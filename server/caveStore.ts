import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import type {
  CaveLegacy,
  CaveNote,
  CreateCavePayload,
  CreateHallPayload,
  HallRecord,
  RealmRegionId,
} from '../shared/types.js';
import { SEEDED_CAVES, SEEDED_HALL_RECORDS } from './seedCaves.js';

const LOCAL_DATA_DIR = path.resolve(process.cwd(), 'data');
const LOCAL_CAVES_FILE = path.join(LOCAL_DATA_DIR, 'local-caves.json');
const LOCAL_HALL_FILE = path.join(LOCAL_DATA_DIR, 'local-hall.json');
const CAVE_COLLECTION = process.env.FIRESTORE_COLLECTION || 'cave_legacies';
const HALL_COLLECTION = process.env.FIRESTORE_HALL_COLLECTION || 'ascension_records';

const VALID_REGIONS = new Set<RealmRegionId>([
  'qingyun',
  'yunxing',
  'cangming',
  'jiuyou',
  'taixu',
]);

function cleanText(input: unknown, maxLen: number, fallback: string): string {
  if (typeof input !== 'string') return fallback;
  const cleaned = input.replace(/\s+/g, ' ').trim().slice(0, maxLen);
  return cleaned || fallback;
}

export class CaveStore {
  private mode: 'firestore' | 'local-json' = 'local-json';
  private firestore: import('@google-cloud/firestore').Firestore | null = null;
  private initialized = false;
  private writeLock: Promise<void> = Promise.resolve();

  async init(): Promise<void> {
    if (this.initialized) return;

    const wantFirestore =
      process.env.USE_LOCAL_STORE !== 'true' &&
      (process.env.FIRESTORE_ENABLED === 'true' || Boolean(process.env.K_SERVICE));

    if (wantFirestore) {
      try {
        const { Firestore } = await import('@google-cloud/firestore');
        const databaseId = process.env.FIRESTORE_DATABASE_ID?.trim();
        const db = new Firestore({
          ignoreUndefinedProperties: true,
          ...(databaseId ? { databaseId } : {}),
        });
        const [caveSnap, hallSnap] = await Promise.all([
          db.collection(CAVE_COLLECTION).limit(1).get(),
          db.collection(HALL_COLLECTION).limit(1).get(),
        ]);
        this.firestore = db;
        this.mode = 'firestore';

        if (caveSnap.empty) {
          const batch = db.batch();
          for (const cave of SEEDED_CAVES) {
            batch.set(db.collection(CAVE_COLLECTION).doc(cave.id), cave);
          }
          await batch.commit();
        }
        if (hallSnap.empty) {
          const batch = db.batch();
          for (const rec of SEEDED_HALL_RECORDS) {
            batch.set(db.collection(HALL_COLLECTION).doc(rec.id), rec);
          }
          await batch.commit();
        }

        this.initialized = true;
        console.log(`[CaveStore] Connected to Firestore (${CAVE_COLLECTION}, ${HALL_COLLECTION})`);
        return;
      } catch (err) {
        console.warn(
          '[CaveStore] Firestore unavailable, falling back to local JSON store:',
          err instanceof Error ? err.message : String(err),
        );
      }
    }

    this.mode = 'local-json';
    await Promise.all([this.ensureLocalFile(LOCAL_CAVES_FILE, SEEDED_CAVES), this.ensureLocalFile(LOCAL_HALL_FILE, SEEDED_HALL_RECORDS)]);
    this.initialized = true;
    console.log(`[CaveStore] Using local JSON store at ${LOCAL_DATA_DIR}`);
  }

  getMode(): 'firestore' | 'local-json' {
    return this.mode;
  }

  private async ensureLocalFile<T>(filePath: string, seed: T[]): Promise<void> {
    await fs.mkdir(LOCAL_DATA_DIR, { recursive: true });
    try {
      await fs.access(filePath);
    } catch {
      await fs.writeFile(filePath, JSON.stringify(seed, null, 2), 'utf-8');
    }
  }

  private async readLocalArray<T>(filePath: string, seed: T[]): Promise<T[]> {
    await this.ensureLocalFile(filePath, seed);
    try {
      const raw = await fs.readFile(filePath, 'utf-8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed as T[];
      }
    } catch {
      // 文件损坏时恢复种子数据
    }
    await fs.writeFile(filePath, JSON.stringify(seed, null, 2), 'utf-8');
    return [...seed];
  }

  private async withWriteLock<T>(fn: () => Promise<T>): Promise<T> {
    let result!: T;
    const run = async () => {
      result = await fn();
    };
    this.writeLock = this.writeLock.then(run, run);
    await this.writeLock;
    return result;
  }

  async listCaves(regionId?: RealmRegionId): Promise<CaveLegacy[]> {
    await this.init();
    const safeRegion = regionId && VALID_REGIONS.has(regionId) ? regionId : undefined;

    if (this.mode === 'firestore' && this.firestore) {
      let query: import('@google-cloud/firestore').Query = this.firestore.collection(CAVE_COLLECTION);
      if (safeRegion) {
        query = query.where('regionId', '==', safeRegion);
      }
      const snap = await query.get();
      const items = snap.docs.map((d) => d.data() as CaveLegacy);
      return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }

    const all = await this.readLocalArray<CaveLegacy>(LOCAL_CAVES_FILE, SEEDED_CAVES);
    const filtered = safeRegion ? all.filter((c) => c.regionId === safeRegion) : all;
    return filtered.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async discoverCave(options: {
    regionId: RealmRegionId;
    excludeIds: string[];
    playerName?: string;
    excludeOwnCaveId?: string;
  }): Promise<CaveLegacy | null> {
    const all = await this.listCaves();
    const excluded = new Set(options.excludeIds);
    if (options.excludeOwnCaveId) {
      excluded.add(options.excludeOwnCaveId);
    }

    // 严格排除已探洞府与本世自建洞府，且不允许同道号自摸非 seeded 洞府
    const eligible = all.filter((c) => {
      if (excluded.has(c.id)) return false;
      if (options.playerName && !c.isSeeded && c.founderName === options.playerName.trim()) {
        return false;
      }
      return true;
    });

    if (eligible.length === 0) return null;

    const sameRegion = eligible.filter((c) => c.regionId === options.regionId);
    const pool = sameRegion.length > 0 ? sameRegion : eligible;

    const weighted: CaveLegacy[] = [];
    for (const cave of pool) {
      const weight = cave.isSeeded ? 1 : 3;
      for (let i = 0; i < weight; i += 1) {
        weighted.push(cave);
      }
    }

    return weighted[Math.floor(Math.random() * weighted.length)] ?? pool[0];
  }

  async createCave(payload: CreateCavePayload): Promise<CaveLegacy> {
    await this.init();
    const regionId: RealmRegionId = VALID_REGIONS.has(payload.regionId)
      ? payload.regionId
      : 'qingyun';
    const founderName = cleanText(payload.founderName, 18, '无名散修');
    const id = `cave-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`;

    const cave: CaveLegacy = {
      id,
      caveName: cleanText(payload.caveName, 24, `${founderName}遗府`),
      founderName,
      founderRealm: cleanText(payload.founderRealm, 14, '练气初期'),
      founderRealmIndex: Math.max(0, Math.min(10, Math.round(Number(payload.founderRealmIndex) || 0))),
      fate: payload.fate,
      regionId,
      trialStyle: payload.trialStyle,
      epitaph: cleanText(payload.epitaph, 180, '大道漫漫，愿后来者得吾余泽，扶摇直上。'),
      relic: {
        ...payload.relic,
        id: `relic-${id}`,
        name: cleanText(payload.relic.name, 20, '无名遗宝'),
        description: cleanText(payload.relic.description, 120, '前辈封存于洞府中的随身至宝。'),
        inheritedFrom: founderName,
      },
      spiritStonesLeft: Math.max(0, Math.min(2000, Math.round(Number(payload.spiritStonesLeft) || 0))),
      qiEcho: Math.max(40, Math.min(1200, Math.round(Number(payload.qiEcho) || 80))),
      discoveries: 0,
      inheritors: [],
      notes: [],
      createdAt: new Date().toISOString(),
      isSeeded: false,
    };

    if (this.mode === 'firestore' && this.firestore) {
      await this.firestore.collection(CAVE_COLLECTION).doc(cave.id).set(cave);
      return cave;
    }

    return this.withWriteLock(async () => {
      const all = await this.readLocalArray<CaveLegacy>(LOCAL_CAVES_FILE, SEEDED_CAVES);
      all.unshift(cave);
      await fs.writeFile(LOCAL_CAVES_FILE, JSON.stringify(all.slice(0, 150), null, 2), 'utf-8');
      return cave;
    });
  }

  async claimCave(
    caveId: string,
    inheritorName: string,
    noteMessage?: string,
  ): Promise<CaveLegacy | null> {
    await this.init();
    const safeName = cleanText(inheritorName, 18, '有缘道友');
    const safeNote =
      typeof noteMessage === 'string' && noteMessage.trim().length > 0
        ? noteMessage.replace(/\s+/g, ' ').trim().slice(0, 60)
        : '';

    const buildUpdated = (current: CaveLegacy): CaveLegacy => {
      const inheritors = Array.from(new Set([safeName, ...(current.inheritors || [])])).slice(0, 12);
      const nextNotes: CaveNote[] = [...(current.notes || [])];
      if (safeNote) {
        nextNotes.unshift({
          author: safeName,
          message: safeNote,
          createdAt: new Date().toISOString(),
        });
      }
      return {
        ...current,
        discoveries: (current.discoveries || 0) + 1,
        inheritors,
        notes: nextNotes.slice(0, 10),
      };
    };

    if (this.mode === 'firestore' && this.firestore) {
      const db = this.firestore;
      const ref = db.collection(CAVE_COLLECTION).doc(caveId);
      return db.runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        if (!snap.exists) return null;
        const updated = buildUpdated(snap.data() as CaveLegacy);
        tx.set(ref, updated);
        return updated;
      });
    }

    return this.withWriteLock(async () => {
      const all = await this.readLocalArray<CaveLegacy>(LOCAL_CAVES_FILE, SEEDED_CAVES);
      const idx = all.findIndex((c) => c.id === caveId);
      if (idx === -1) return null;
      const updated = buildUpdated(all[idx]);
      all[idx] = updated;
      await fs.writeFile(LOCAL_CAVES_FILE, JSON.stringify(all, null, 2), 'utf-8');
      return updated;
    });
  }

  async listHallRecords(): Promise<HallRecord[]> {
    await this.init();
    if (this.mode === 'firestore' && this.firestore) {
      const snap = await this.firestore.collection(HALL_COLLECTION).get();
      const items = snap.docs.map((d) => d.data() as HallRecord);
      return items
        .sort((a, b) => {
          if (a.status !== b.status) return a.status === 'ascended' ? -1 : 1;
          if (a.realmIndex !== b.realmIndex) return b.realmIndex - a.realmIndex;
          return b.createdAt.localeCompare(a.createdAt);
        })
        .slice(0, 80);
    }

    const all = await this.readLocalArray<HallRecord>(LOCAL_HALL_FILE, SEEDED_HALL_RECORDS);
    return all
      .sort((a, b) => {
        if (a.status !== b.status) return a.status === 'ascended' ? -1 : 1;
        if (a.realmIndex !== b.realmIndex) return b.realmIndex - a.realmIndex;
        return b.createdAt.localeCompare(a.createdAt);
      })
      .slice(0, 80);
  }

  async createHallRecord(payload: CreateHallPayload): Promise<HallRecord> {
    await this.init();
    const id = `hall-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`;
    const record: HallRecord = {
      id,
      daoName: cleanText(payload.daoName, 18, '无名修士'),
      status: payload.status === 'ascended' ? 'ascended' : 'fallen',
      realmName: cleanText(payload.realmName, 14, '练气初期'),
      realmIndex: Math.max(0, Math.min(10, Math.round(Number(payload.realmIndex) || 0))),
      age: Math.max(16, Math.min(9999, Math.round(Number(payload.age) || 16))),
      spiritRootName: cleanText(payload.spiritRootName, 20, '凡尘灵根'),
      destinyName: cleanText(payload.destinyName, 16, '无名命格'),
      daoPathName: payload.daoPathName ? cleanText(payload.daoPathName, 20, '') : undefined,
      calamityLabel: payload.calamityLabel ? cleanText(payload.calamityLabel, 20, '') : undefined,
      opportunitiesMet: Math.max(0, Math.min(9999, Math.round(Number(payload.opportunitiesMet) || 0))),
      endingTitle: cleanText(payload.endingTitle, 28, '仙途留名'),
      verseSummary: cleanText(payload.verseSummary, 140, '一念问仙途，浮生皆机缘。'),
      caveName: payload.caveName ? cleanText(payload.caveName, 24, '') : undefined,
      createdAt: new Date().toISOString(),
      isSeeded: false,
    };

    if (this.mode === 'firestore' && this.firestore) {
      await this.firestore.collection(HALL_COLLECTION).doc(record.id).set(record);
      return record;
    }

    return this.withWriteLock(async () => {
      const all = await this.readLocalArray<HallRecord>(LOCAL_HALL_FILE, SEEDED_HALL_RECORDS);
      all.unshift(record);
      await fs.writeFile(LOCAL_HALL_FILE, JSON.stringify(all.slice(0, 100), null, 2), 'utf-8');
      return record;
    });
  }

  async getStats(): Promise<{ caveCount: number; totalDiscoveries: number; hallCount: number }> {
    const [caves, hall] = await Promise.all([this.listCaves(), this.listHallRecords()]);
    const totalDiscoveries = caves.reduce((sum, c) => sum + (c.discoveries || 0), 0);
    return { caveCount: caves.length, totalDiscoveries, hallCount: hall.length };
  }
}

export const caveStore = new CaveStore();
