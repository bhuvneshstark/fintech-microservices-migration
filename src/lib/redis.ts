import Redis from "ioredis";

const REDIS_URL = process.env.REDIS_URL || "";

class RedisService {
  private client: Redis | null = null;
  private isConnected: boolean = false;
  private isDisabled: boolean = false;
  private defaultTTL: number = 300; // 5 minutes in seconds

  private checkDisabled(): boolean {
    if (this.isDisabled) return true;
    if (!REDIS_URL) {
      this.isDisabled = true;
      console.log("⚠️ Redis not configured — caching disabled");
      return true;
    }
    return false;
  }

  async getClient(): Promise<Redis> {
    if (this.checkDisabled()) {
      throw new Error("Redis is not configured");
    }
    if (this.client && this.isConnected) {
      return this.client;
    }

    this.client = new Redis(REDIS_URL, {
      maxRetriesPerRequest: 1,
      retryStrategy(times) {
        const delay = Math.min(times * 200, 2000);
        return delay;
      },
      connectTimeout: 3000,
      lazyConnect: true,
    });

    this.client.on("connect", () => {
      console.log("✅ Redis connected successfully");
      this.isConnected = true;
    });

    this.client.on("error", (err) => {
      console.warn("⚠️ Redis connection error:", err.message);
      this.isConnected = false;
    });

    this.client.on("close", () => {
      console.warn("⚠️ Redis connection closed");
      this.isConnected = false;
    });

    await this.client.connect();
    return this.client;
  }

  async get<T>(key: string): Promise<T | null> {
    if (this.checkDisabled()) return null;
    try {
      const client = await this.getClient();
      const data = await client.get(key);
      if (!data) return null;
      return JSON.parse(data) as T;
    } catch (error) {
      console.warn("Redis get error:", error);
      return null;
    }
  }

  async set(key: string, data: unknown, ttlSeconds?: number): Promise<void> {
    if (this.checkDisabled()) return;
    try {
      const client = await this.getClient();
      const ttl = ttlSeconds || this.defaultTTL;
      await client.set(key, JSON.stringify(data), "EX", ttl);
    } catch (error) {
      console.warn("Redis set error:", error);
    }
  }

  async del(key: string): Promise<void> {
    if (this.checkDisabled()) return;
    try {
      const client = await this.getClient();
      await client.del(key);
    } catch (error) {
      console.warn("Redis del error:", error);
    }
  }

  async invalidatePattern(pattern: string): Promise<void> {
    if (this.checkDisabled()) return;
    try {
      const client = await this.getClient();
      const keys = await client.keys(pattern);
      if (keys.length > 0) {
        await client.del(...keys);
      }
    } catch (error) {
      console.warn("Redis invalidatePattern error:", error);
    }
  }

  async clear(): Promise<void> {
    if (this.checkDisabled()) return;
    try {
      const client = await this.getClient();
      await client.flushdb();
    } catch (error) {
      console.warn("Redis clear error:", error);
    }
  }

  async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.quit();
      this.client = null;
      this.isConnected = false;
    }
  }
}

export const redis = new RedisService();
export default redis;
