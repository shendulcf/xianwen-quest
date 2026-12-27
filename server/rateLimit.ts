import type { NextFunction, Request, Response } from 'express';

interface WindowEntry {
  timestamps: number[];
}

export function createRateLimiter(options: {
  windowMs: number;
  maxRequests: number;
  message?: string;
}) {
  const store = new Map<string, WindowEntry>();
  let lastPrune = Date.now();

  return (req: Request, res: Response, next: NextFunction): void => {
    const now = Date.now();
    const key = (req.ip || req.socket.remoteAddress || 'unknown').trim();

    if (now - lastPrune > options.windowMs * 2) {
      lastPrune = now;
      for (const [k, v] of store.entries()) {
        const recent = v.timestamps.filter((t) => now - t < options.windowMs);
        if (recent.length === 0) store.delete(k);
        else v.timestamps = recent;
      }
    }

    const entry = store.get(key) ?? { timestamps: [] };
    entry.timestamps = entry.timestamps.filter((t) => now - t < options.windowMs);

    if (entry.timestamps.length >= options.maxRequests) {
      res.status(429).json({
        error: options.message || '天机运转频繁，请稍候片刻再试。',
      });
      return;
    }

    entry.timestamps.push(now);
    store.set(key, entry);
    next();
  };
}
