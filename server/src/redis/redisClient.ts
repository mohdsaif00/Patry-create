// Redis Memory Client abstraction for Realtime State & Rate Limiting

class RedisStateStore {
  private cache: Map<string, { value: string; expiresAt?: number }> = new Map();
  private sets: Map<string, Set<string>> = new Map();

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    const expiresAt = ttlSeconds ? Date.now() + ttlSeconds * 1000 : undefined;
    this.cache.set(key, { value, expiresAt });
  }

  async get(key: string): Promise<string | null> {
    const entry = this.cache.get(key);
    if (!entry) return null;
    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    return entry.value;
  }

  async del(key: string): Promise<void> {
    this.cache.delete(key);
    this.sets.delete(key);
  }

  async sadd(key: string, member: string): Promise<void> {
    if (!this.sets.has(key)) {
      this.sets.set(key, new Set());
    }
    this.sets.get(key)!.add(member);
  }

  async srem(key: string, member: string): Promise<void> {
    if (this.sets.has(key)) {
      this.sets.get(key)!.delete(member);
    }
  }

  async smembers(key: string): Promise<string[]> {
    if (!this.sets.has(key)) return [];
    return Array.from(this.sets.get(key)!);
  }

  async scard(key: string): Promise<number> {
    if (!this.sets.has(key)) return 0;
    return this.sets.get(key)!.size;
  }

  async incr(key: string, ttlSeconds: number = 60): Promise<number> {
    const currentStr = await this.get(key);
    let count = currentStr ? parseInt(currentStr, 10) : 0;
    count += 1;
    await this.set(key, count.toString(), ttlSeconds);
    return count;
  }
}

export const redisClient = new RedisStateStore();
