import type {
  AiEncounterResponse,
  CaveLegacy,
  CreateCavePayload,
  CreateHallPayload,
  HallRecord,
  PlayerState,
  RealmRegionId,
  SystemStatusResponse,
} from '../../shared/types.js';

export async function fetchSystemStatus(): Promise<SystemStatusResponse> {
  const resp = await fetch('/api/status');
  if (!resp.ok) throw new Error('无法读取天机阁状态');
  return resp.json();
}

export async function fetchCaveList(regionId?: RealmRegionId): Promise<{
  caves: CaveLegacy[];
  storageMode: 'firestore' | 'local-json';
}> {
  const url = regionId ? `/api/caves?region=${encodeURIComponent(regionId)}` : '/api/caves';
  const resp = await fetch(url);
  if (!resp.ok) throw new Error('读取洞府遗泽录失败');
  return resp.json();
}

export async function discoverCaveLegacy(params: {
  regionId: RealmRegionId;
  excludeIds: string[];
  playerName: string;
  ownCaveId?: string;
}): Promise<CaveLegacy | null> {
  const q = new URLSearchParams({
    region: params.regionId,
    exclude: params.excludeIds.join(','),
    playerName: params.playerName,
  });
  if (params.ownCaveId) {
    q.set('ownCaveId', params.ownCaveId);
  }
  const resp = await fetch(`/api/caves/discover?${q.toString()}`);
  if (resp.status === 404) return null;
  if (!resp.ok) throw new Error('灵识寻迹受阻');
  const data = (await resp.json()) as { cave: CaveLegacy };
  return data.cave;
}

export async function publishCaveLegacy(payload: CreateCavePayload): Promise<CaveLegacy> {
  const resp = await fetch('/api/caves', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!resp.ok) {
    const err = await resp.json().catch(() => ({}));
    throw new Error((err as { error?: string }).error || '开辟洞府失败');
  }
  const data = (await resp.json()) as { cave: CaveLegacy };
  return data.cave;
}

export async function recordCaveClaim(
  caveId: string,
  inheritorName: string,
  note?: string,
): Promise<CaveLegacy | null> {
  const resp = await fetch(`/api/caves/${encodeURIComponent(caveId)}/claim`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ inheritorName, ...(note ? { note } : {}) }),
  });
  if (!resp.ok) return null;
  const data = (await resp.json()) as { cave: CaveLegacy };
  return data.cave;
}

export async function fetchHallRecords(): Promise<{
  records: HallRecord[];
  storageMode: 'firestore' | 'local-json';
}> {
  const resp = await fetch('/api/hall');
  if (!resp.ok) throw new Error('读取飞升录失败');
  return resp.json();
}

export async function publishHallRecord(payload: CreateHallPayload): Promise<HallRecord | null> {
  const resp = await fetch('/api/hall', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!resp.ok) return null;
  const data = (await resp.json()) as { record: HallRecord };
  return data.record;
}

export async function requestAiEncounter(
  player: PlayerState,
  userGeminiKey?: string,
): Promise<AiEncounterResponse> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (userGeminiKey && userGeminiKey.trim()) {
    headers['x-gemini-api-key'] = userGeminiKey.trim();
  }
  const resp = await fetch('/api/ai/encounter', {
    method: 'POST',
    headers,
    body: JSON.stringify({ player }),
  });
  if (!resp.ok) throw new Error('天机推演受阻');
  return resp.json();
}
