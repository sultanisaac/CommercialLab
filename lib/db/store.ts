import { Redis } from "@upstash/redis";

export interface SlotHoldRequest {
  studioSlug: string;
  dateCompact: string; // YYYYMMDD
  hours: number[];
  holdValue: string;
  ttlSeconds: number;
  gearChecks: { gearId: string; quantity: number; maxStock: number }[];
}

export interface SlotHoldResult {
  ok: boolean;
  conflictReason?: "slot" | "gear";
  conflictKey?: string;
}

export interface KeyValueStore {
  mode: "upstash" | "memory";
  get<T = string>(key: string): Promise<T | null>;
  set(key: string, value: unknown, ttlSeconds?: number): Promise<void>;
  setNx(key: string, value: unknown, ttlSeconds?: number): Promise<boolean>;
  del(...keys: string[]): Promise<void>;
  sadd(key: string, ...members: string[]): Promise<void>;
  srem(key: string, ...members: string[]): Promise<void>;
  smembers(key: string): Promise<string[]>;
  zadd(key: string, score: number, member: string): Promise<void>;
  zrem(key: string, member: string): Promise<void>;
  zrange(key: string, start: number, stop: number, rev?: boolean): Promise<string[]>;
  hset(key: string, field: string, value: unknown): Promise<void>;
  hget<T = string>(key: string, field: string): Promise<T | null>;
  hgetall(key: string): Promise<Record<string, unknown>>;
  hincrby(key: string, field: string, increment: number): Promise<number>;
  lpush(key: string, value: unknown): Promise<void>;
  rpush(key: string, value: unknown): Promise<void>;
  lrange<T = unknown>(key: string, start: number, stop: number): Promise<T[]>;
  lset(key: string, index: number, value: unknown): Promise<void>;
  incrby(key: string, amount: number): Promise<number>;
  keys(pattern: string): Promise<string[]>;
  flushPrefix(prefixes: string[]): Promise<void>;
  acquireSlotsAndGear(req: SlotHoldRequest): Promise<SlotHoldResult>;
  releaseSlotsAndGear(
    studioSlug: string,
    dateCompact: string,
    hours: number[],
    expectedValuePrefix: string,
    gearItems: { gearId: string; quantity: number }[]
  ): Promise<void>;
  confirmSlotsPermanent(
    studioSlug: string,
    dateCompact: string,
    hours: number[],
    bookingId: string
  ): Promise<void>;
}

interface MemoryEntry {
  value: unknown;
  expiresAt?: number;
}

class MemoryKeyValueStore implements KeyValueStore {
  mode: "memory" = "memory";
  private kv = new Map<string, MemoryEntry>();
  private sets = new Map<string, Set<string>>();
  private zsets = new Map<string, Map<string, number>>();
  private hashes = new Map<string, Map<string, unknown>>();
  private lists = new Map<string, unknown[]>();

  private isExpired(key: string): boolean {
    const entry = this.kv.get(key);
    if (!entry) return true;
    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      this.kv.delete(key);
      return true;
    }
    return false;
  }

  async get<T = string>(key: string): Promise<T | null> {
    if (this.isExpired(key)) return null;
    const entry = this.kv.get(key);
    return (entry?.value as T) ?? null;
  }

  async set(key: string, value: unknown, ttlSeconds?: number): Promise<void> {
    this.kv.set(key, {
      value,
      expiresAt: ttlSeconds ? Date.now() + ttlSeconds * 1000 : undefined,
    });
  }

  async setNx(key: string, value: unknown, ttlSeconds?: number): Promise<boolean> {
    if (!this.isExpired(key)) return false;
    await this.set(key, value, ttlSeconds);
    return true;
  }

  async del(...keys: string[]): Promise<void> {
    for (const k of keys) {
      this.kv.delete(k);
      this.sets.delete(k);
      this.zsets.delete(k);
      this.hashes.delete(k);
      this.lists.delete(k);
    }
  }

  async sadd(key: string, ...members: string[]): Promise<void> {
    let set = this.sets.get(key);
    if (!set) {
      set = new Set<string>();
      this.sets.set(key, set);
    }
    for (const m of members) set.add(m);
  }

  async srem(key: string, ...members: string[]): Promise<void> {
    const set = this.sets.get(key);
    if (!set) return;
    for (const m of members) set.delete(m);
  }

  async smembers(key: string): Promise<string[]> {
    return Array.from(this.sets.get(key) ?? []);
  }

  async zadd(key: string, score: number, member: string): Promise<void> {
    let map = this.zsets.get(key);
    if (!map) {
      map = new Map<string, number>();
      this.zsets.set(key, map);
    }
    map.set(member, score);
  }

  async zrem(key: string, member: string): Promise<void> {
    this.zsets.get(key)?.delete(member);
  }

  async zrange(key: string, start: number, stop: number, rev = false): Promise<string[]> {
    const map = this.zsets.get(key);
    if (!map) return [];
    const sorted = Array.from(map.entries()).sort((a, b) => (rev ? b[1] - a[1] : a[1] - b[1]));
    const end = stop < 0 ? sorted.length + stop + 1 : stop + 1;
    return sorted.slice(start, end).map(([m]) => m);
  }

  async hset(key: string, field: string, value: unknown): Promise<void> {
    let map = this.hashes.get(key);
    if (!map) {
      map = new Map<string, unknown>();
      this.hashes.set(key, map);
    }
    map.set(field, value);
  }

  async hget<T = string>(key: string, field: string): Promise<T | null> {
    const val = this.hashes.get(key)?.get(field);
    return val === undefined ? null : (val as T);
  }

  async hgetall(key: string): Promise<Record<string, unknown>> {
    const map = this.hashes.get(key);
    if (!map) return {};
    return Object.fromEntries(map.entries());
  }

  async hincrby(key: string, field: string, increment: number): Promise<number> {
    let map = this.hashes.get(key);
    if (!map) {
      map = new Map<string, unknown>();
      this.hashes.set(key, map);
    }
    const current = Number(map.get(field) ?? 0);
    const next = Math.max(0, current + increment);
    map.set(field, next);
    return next;
  }

  async lpush(key: string, value: unknown): Promise<void> {
    let arr = this.lists.get(key);
    if (!arr) {
      arr = [];
      this.lists.set(key, arr);
    }
    arr.unshift(value);
  }

  async rpush(key: string, value: unknown): Promise<void> {
    let arr = this.lists.get(key);
    if (!arr) {
      arr = [];
      this.lists.set(key, arr);
    }
    arr.push(value);
  }

  async lrange<T = unknown>(key: string, start: number, stop: number): Promise<T[]> {
    const arr = this.lists.get(key);
    if (!arr) return [];
    const end = stop < 0 ? arr.length + stop + 1 : stop + 1;
    return arr.slice(start, end) as T[];
  }

  async lset(key: string, index: number, value: unknown): Promise<void> {
    const arr = this.lists.get(key);
    if (!arr || index < 0 || index >= arr.length) return;
    arr[index] = value;
  }

  async incrby(key: string, amount: number): Promise<number> {
    const cur = Number((await this.get(key)) ?? 0);
    const next = cur + amount;
    await this.set(key, String(next));
    return next;
  }

  async keys(pattern: string): Promise<string[]> {
    const regex = new RegExp(
      "^" + pattern.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$"
    );
    const allKeys = new Set<string>([
      ...this.kv.keys(),
      ...this.sets.keys(),
      ...this.zsets.keys(),
      ...this.hashes.keys(),
      ...this.lists.keys(),
    ]);
    return Array.from(allKeys).filter((k) => {
      if (this.kv.has(k) && this.isExpired(k)) return false;
      return regex.test(k);
    });
  }

  async flushPrefix(prefixes: string[]): Promise<void> {
    for (const p of prefixes) {
      const matched = await this.keys(`${p}*`);
      await this.del(...matched);
    }
  }

  async acquireSlotsAndGear(req: SlotHoldRequest): Promise<SlotHoldResult> {
    // 1. Verify all slots are free
    for (const h of req.hours) {
      const hh = String(h).padStart(2, "0");
      const slotKey = `slot:${req.studioSlug}:${req.dateCompact}:${hh}`;
      if (!this.isExpired(slotKey)) {
        return { ok: false, conflictReason: "slot", conflictKey: slotKey };
      }
    }

    // 2. Verify all gear quantities fit stock across every selected hour
    for (const gear of req.gearChecks) {
      const gearKey = `gearuse:${gear.gearId}:${req.dateCompact}`;
      for (const h of req.hours) {
        const current = Number((await this.hget(gearKey, String(h))) ?? 0);
        if (current + gear.quantity > gear.maxStock) {
          return { ok: false, conflictReason: "gear", conflictKey: gear.gearId };
        }
      }
    }

    // 3. Commit atomically (single threaded JS event loop)
    for (const h of req.hours) {
      const hh = String(h).padStart(2, "0");
      const slotKey = `slot:${req.studioSlug}:${req.dateCompact}:${hh}`;
      await this.set(slotKey, req.holdValue, req.ttlSeconds);
    }
    for (const gear of req.gearChecks) {
      const gearKey = `gearuse:${gear.gearId}:${req.dateCompact}`;
      for (const h of req.hours) {
        await this.hincrby(gearKey, String(h), gear.quantity);
      }
    }
    return { ok: true };
  }

  async releaseSlotsAndGear(
    studioSlug: string,
    dateCompact: string,
    hours: number[],
    expectedValuePrefix: string,
    gearItems: { gearId: string; quantity: number }[]
  ): Promise<void> {
    let releasedAny = false;
    for (const h of hours) {
      const hh = String(h).padStart(2, "0");
      const slotKey = `slot:${studioSlug}:${dateCompact}:${hh}`;
      const raw = await this.get<string | number>(slotKey);
      const val = raw != null ? String(raw) : "";
      if (val && (val === expectedValuePrefix || val.startsWith(expectedValuePrefix))) {
        await this.del(slotKey);
        releasedAny = true;
      }
    }
    if (releasedAny) {
      for (const gear of gearItems) {
        const gearKey = `gearuse:${gear.gearId}:${dateCompact}`;
        for (const h of hours) {
          await this.hincrby(gearKey, String(h), -gear.quantity);
        }
      }
    }
  }

  async confirmSlotsPermanent(
    studioSlug: string,
    dateCompact: string,
    hours: number[],
    bookingId: string
  ): Promise<void> {
    for (const h of hours) {
      const hh = String(h).padStart(2, "0");
      const slotKey = `slot:${studioSlug}:${dateCompact}:${hh}`;
      await this.set(slotKey, bookingId);
    }
  }
}

class UpstashKeyValueStore implements KeyValueStore {
  mode: "upstash" = "upstash";
  private redis: Redis;

  constructor(url: string, token: string) {
    this.redis = new Redis({ url, token });
  }

  async get<T = string>(key: string): Promise<T | null> {
    return (await this.redis.get<T>(key)) ?? null;
  }

  async set(key: string, value: unknown, ttlSeconds?: number): Promise<void> {
    if (ttlSeconds) {
      await this.redis.set(key, value, { ex: ttlSeconds });
    } else {
      await this.redis.set(key, value);
    }
  }

  async setNx(key: string, value: unknown, ttlSeconds?: number): Promise<boolean> {
    const res = ttlSeconds
      ? await this.redis.set(key, value, { nx: true, ex: ttlSeconds })
      : await this.redis.set(key, value, { nx: true });
    return res === "OK";
  }

  async del(...keys: string[]): Promise<void> {
    if (keys.length === 0) return;
    await this.redis.del(...keys);
  }

  async sadd(key: string, ...members: string[]): Promise<void> {
    if (members.length === 0) return;
    await this.redis.sadd(key, ...(members as [string, ...string[]]));
  }

  async srem(key: string, ...members: string[]): Promise<void> {
    if (members.length === 0) return;
    await this.redis.srem(key, ...(members as [string, ...string[]]));
  }

  async smembers(key: string): Promise<string[]> {
    return (await this.redis.smembers<string[]>(key)) ?? [];
  }

  async zadd(key: string, score: number, member: string): Promise<void> {
    await this.redis.zadd(key, { score, member });
  }

  async zrem(key: string, member: string): Promise<void> {
    await this.redis.zrem(key, member);
  }

  async zrange(key: string, start: number, stop: number, rev = false): Promise<string[]> {
    const res = await this.redis.zrange<string[]>(key, start, stop, rev ? { rev: true } : undefined);
    return res ?? [];
  }

  async hset(key: string, field: string, value: unknown): Promise<void> {
    await this.redis.hset(key, { [field]: value });
  }

  async hget<T = string>(key: string, field: string): Promise<T | null> {
    return (await this.redis.hget<T>(key, field)) ?? null;
  }

  async hgetall(key: string): Promise<Record<string, unknown>> {
    return (await this.redis.hgetall<Record<string, unknown>>(key)) ?? {};
  }

  async hincrby(key: string, field: string, increment: number): Promise<number> {
    return await this.redis.hincrby(key, field, increment);
  }

  async lpush(key: string, value: unknown): Promise<void> {
    await this.redis.lpush(key, value);
  }

  async rpush(key: string, value: unknown): Promise<void> {
    await this.redis.rpush(key, value);
  }

  async lrange<T = unknown>(key: string, start: number, stop: number): Promise<T[]> {
    return (await this.redis.lrange<T>(key, start, stop)) ?? [];
  }

  async lset(key: string, index: number, value: unknown): Promise<void> {
    await this.redis.lset(key, index, value);
  }

  async incrby(key: string, amount: number): Promise<number> {
    return await this.redis.incrby(key, amount);
  }

  async keys(pattern: string): Promise<string[]> {
    return (await this.redis.keys(pattern)) ?? [];
  }

  async flushPrefix(prefixes: string[]): Promise<void> {
    for (const p of prefixes) {
      const matched = await this.keys(`${p}*`);
      if (matched.length > 0) {
        await this.del(...matched);
      }
    }
  }

  async acquireSlotsAndGear(req: SlotHoldRequest): Promise<SlotHoldResult> {
    const slotKeys = req.hours.map(
      (h) => `slot:${req.studioSlug}:${req.dateCompact}:${String(h).padStart(2, "0")}`
    );
    const gearKeys = req.gearChecks.map((g) => `gearuse:${g.gearId}:${req.dateCompact}`);

    const script = `
      local slotCount = tonumber(ARGV[1])
      local holdVal = ARGV[2]
      local ttl = tonumber(ARGV[3])
      local gearCount = tonumber(ARGV[4])
      local hoursCsv = ARGV[5]

      for i = 1, slotCount do
        if redis.call("EXISTS", KEYS[i]) == 1 then
          return {"slot", KEYS[i]}
        end
      end

      local hours = {}
      for h in string.gmatch(hoursCsv, "[^,]+") do
        table.insert(hours, h)
      end

      for g = 1, gearCount do
        local gKey = KEYS[slotCount + g]
        local qty = tonumber(ARGV[5 + (g - 1) * 2 + 1])
        local maxStock = tonumber(ARGV[5 + (g - 1) * 2 + 2])
        for _, h in ipairs(hours) do
          local cur = tonumber(redis.call("HGET", gKey, h) or "0")
          if cur + qty > maxStock then
            return {"gear", gKey}
          end
        end
      end

      for i = 1, slotCount do
        redis.call("SET", KEYS[i], holdVal, "NX", "EX", ttl)
      end

      for g = 1, gearCount do
        local gKey = KEYS[slotCount + g]
        local qty = tonumber(ARGV[5 + (g - 1) * 2 + 1])
        for _, h in ipairs(hours) do
          redis.call("HINCRBY", gKey, h, qty)
        end
      end

      return {"ok", ""}
    `;

    const args: (string | number)[] = [
      slotKeys.length,
      req.holdValue,
      req.ttlSeconds,
      req.gearChecks.length,
      req.hours.join(","),
    ];
    for (const g of req.gearChecks) {
      args.push(g.quantity, g.maxStock);
    }

    const res = (await this.redis.eval(script, [...slotKeys, ...gearKeys], args)) as string[];
    if (res && res[0] === "ok") {
      return { ok: true };
    }
    return {
      ok: false,
      conflictReason: res?.[0] === "gear" ? "gear" : "slot",
      conflictKey: res?.[1],
    };
  }

  async releaseSlotsAndGear(
    studioSlug: string,
    dateCompact: string,
    hours: number[],
    expectedValuePrefix: string,
    gearItems: { gearId: string; quantity: number }[]
  ): Promise<void> {
    let releasedAny = false;
    for (const h of hours) {
      const hh = String(h).padStart(2, "0");
      const slotKey = `slot:${studioSlug}:${dateCompact}:${hh}`;
      const raw = await this.get<string | number>(slotKey);
      const val = raw != null ? String(raw) : "";
      if (val && (val === expectedValuePrefix || val.startsWith(expectedValuePrefix))) {
        await this.del(slotKey);
        releasedAny = true;
      }
    }
    if (releasedAny) {
      for (const gear of gearItems) {
        const gearKey = `gearuse:${gear.gearId}:${dateCompact}`;
        for (const h of hours) {
          const next = await this.hincrby(gearKey, String(h), -gear.quantity);
          if (next < 0) {
            await this.hset(gearKey, String(h), 0);
          }
        }
      }
    }
  }

  async confirmSlotsPermanent(
    studioSlug: string,
    dateCompact: string,
    hours: number[],
    bookingId: string
  ): Promise<void> {
    for (const h of hours) {
      const hh = String(h).padStart(2, "0");
      const slotKey = `slot:${studioSlug}:${dateCompact}:${hh}`;
      await this.set(slotKey, bookingId);
    }
  }
}

const globalForStore = globalThis as unknown as {
  __commercialLabStore?: KeyValueStore;
};

export function getUpstashCredentials(): { url: string; token: string } | null {
  const url = (
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    ""
  ).trim();
  const token = (
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    ""
  ).trim();
  if (!url || !token) return null;
  return { url, token };
}

export function getStore(): KeyValueStore {
  const creds = getUpstashCredentials();
  if (!globalForStore.__commercialLabStore) {
    if (creds) {
      globalForStore.__commercialLabStore = new UpstashKeyValueStore(creds.url, creds.token);
    } else {
      globalForStore.__commercialLabStore = new MemoryKeyValueStore();
    }
  } else if (creds && globalForStore.__commercialLabStore.mode === "memory") {
    globalForStore.__commercialLabStore = new UpstashKeyValueStore(creds.url, creds.token);
  }
  return globalForStore.__commercialLabStore;
}

