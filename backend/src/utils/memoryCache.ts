import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';

const MAX_ENTRIES = 500;

/**
 * A small cache inside this process. It saves the trip to a database that may be on another continent.
 * Off when CACHE_SECONDS is 0, which is the default on Vercel, where many copies of the API run side by side
 * and one copy cannot tell the others that something changed.
 */
export class MemoryCache<T> {
  private rows = new Map<string, { value: T; until: number }>();
  /** Goes up on every clear, so an answer read before a change is never stored after it. */
  version = 0;

  get(key: string): T | undefined {
    const row = this.rows.get(key);
    if (row && row.until > Date.now()) return row.value;
    this.rows.delete(key);
    return undefined;
  }
  set(key: string, value: T, version = this.version) {
    if (!env.cacheSeconds || version !== this.version) return;
    if (this.rows.size >= MAX_ENTRIES) this.rows.delete(this.rows.keys().next().value as string);
    this.rows.set(key, { value, until: Date.now() + env.cacheSeconds * 1000 });
  }
  clear() {
    this.version++;
    this.rows.clear();
  }
}

const answers = new MemoryCache<unknown>();

/** Reuses successful answers to public GET requests. Never put this in front of anything personal. */
export function cachePublic(req: Request, res: Response, next: NextFunction) {
  if (req.method !== 'GET' || !env.cacheSeconds) return next();
  const key = req.originalUrl;
  const hit = answers.get(key);
  if (hit) return res.json(hit);
  const { version } = answers;
  const send = res.json.bind(res);
  res.json = (body) => {
    if (res.statusCode === 200) answers.set(key, body, version);
    return send(body);
  };
  return next();
}

/** Empties the public cache before the answer to an admin's change goes out, so the next read is fresh. */
export function clearPublicOnChange(req: Request, res: Response, next: NextFunction) {
  if (req.method !== 'GET') {
    const send = res.json.bind(res);
    res.json = (body) => {
      answers.clear();
      return send(body);
    };
  }
  next();
}
