import { Redis } from "@upstash/redis";

// One place for storage. Production uses Upstash Redis (Vercel Marketplace sets these env vars);
// without it we fall back to process memory, which is fine for local development but is NOT
// shared between serverless instances, so production needs Redis.
const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;

export const redis = url && token ? new Redis({ url, token }) : null;
export const storeIsPersistent = redis !== null;

const memory = new Map<string, { value: string; expires: number | null }>();

export async function kvGet(key: string): Promise<string | null> {
  if (redis) {
    const value = await redis.get<unknown>(key);
    if (value === null || value === undefined) return null;
    return typeof value === "string" ? value : JSON.stringify(value);
  }
  const entry = memory.get(key);
  if (!entry) return null;
  if (entry.expires && entry.expires < Date.now()) {
    memory.delete(key);
    return null;
  }
  return entry.value;
}

export async function kvSet(
  key: string,
  value: string,
  seconds: number | null,
  onlyIfAbsent = false,
): Promise<boolean> {
  if (redis) {
    let result: unknown;
    if (onlyIfAbsent && seconds) result = await redis.set(key, value, { ex: seconds, nx: true });
    else if (onlyIfAbsent) result = await redis.set(key, value, { nx: true });
    else if (seconds) result = await redis.set(key, value, { ex: seconds });
    else result = await redis.set(key, value);
    return result === "OK";
  }
  if (onlyIfAbsent && (await kvGet(key)) !== null) return false;
  memory.set(key, { value, expires: seconds ? Date.now() + seconds * 1000 : null });
  return true;
}

export async function kvRemove(key: string) {
  if (redis) await redis.del(key);
  else memory.delete(key);
}

/** Fetch many keys in one round trip. */
export async function kvMget(keys: string[]): Promise<(string | null)[]> {
  if (keys.length === 0) return [];
  if (redis) {
    const values = await redis.mget<unknown[]>(...keys);
    return values.map((v) => (v === null || v === undefined ? null : typeof v === "string" ? v : JSON.stringify(v)));
  }
  return Promise.all(keys.map((k) => kvGet(k)));
}
