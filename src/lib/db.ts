import fs from "fs";
import path from "path";

const DB_PATH = path.join(process.cwd(), "db", "data.json");

interface CacheEntry {
  data: unknown;
  expiry: number;
}

const cache = new Map<string, CacheEntry>();
const CACHE_TTL = 5000; // 5 seconds

function ensureDbFile(): void {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initialData: Record<string, unknown[]> = {
      users: [],
      transactions: [],
      payments: [],
      auditLogs: [],
      serviceHealth: [],
      walletTransactions: [],
      moneyRequests: [],
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initialData, null, 2));
  }
}

function readDb(): Record<string, unknown[]> {
  ensureDbFile();
  const raw = fs.readFileSync(DB_PATH, "utf-8");
  return JSON.parse(raw);
}

function writeDb(data: Record<string, unknown[]>): void {
  ensureDbFile();
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

function getCacheKey(collection: string, query?: string): string {
  return `${collection}:${query || "all"}`;
}

// ─── CRUD Operations ───────────────────────────────

function findAll<T>(collection: string): T[] {
  const cacheKey = getCacheKey(collection);
  const cached = cache.get(cacheKey);
  if (cached && cached.expiry > Date.now()) {
    return cached.data as T[];
  }
  const data = readDb();
  const items = (data[collection] || []) as T[];
  cache.set(cacheKey, { data: items, expiry: Date.now() + CACHE_TTL });
  return items;
}

function findById<T extends { id: string }>(collection: string, id: string): T | undefined {
  const items = findAll<T>(collection);
  return items.find((item) => item.id === id);
}

function insert<T extends { id: string }>(collection: string, item: T): T {
  const data = readDb();
  if (!data[collection]) data[collection] = [];
  (data[collection] as T[]).push(item);
  writeDb(data);
  invalidateCache(collection);
  return item;
}

function insertMany<T extends { id: string }>(collection: string, items: T[]): T[] {
  const data = readDb();
  if (!data[collection]) data[collection] = [];
  (data[collection] as T[]).push(...items);
  writeDb(data);
  invalidateCache(collection);
  return items;
}

function update<T extends { id: string }>(collection: string, id: string, updates: Partial<T>): T | undefined {
  const data = readDb();
  const items = (data[collection] || []) as T[];
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return undefined;
  items[index] = { ...items[index], ...updates };
  data[collection] = items;
  writeDb(data);
  invalidateCache(collection);
  return items[index];
}

function remove(collection: string, id: string): boolean {
  const data = readDb();
  const items = data[collection] || [];
  const index = items.findIndex((item: { id: string }) => item.id === id);
  if (index === -1) return false;
  items.splice(index, 1);
  data[collection] = items;
  writeDb(data);
  invalidateCache(collection);
  return true;
}

function clearCollection(collection: string): void {
  const data = readDb();
  data[collection] = [];
  writeDb(data);
  invalidateCache(collection);
}

function clearAll(): void {
  const initialData: Record<string, unknown[]> = {
    users: [],
    transactions: [],
    payments: [],
    auditLogs: [],
    serviceHealth: [],
    walletTransactions: [],
    moneyRequests: [],
  };
  writeDb(initialData);
  cache.clear();
}

function count(collection: string): number {
  const items = findAll(collection);
  return items.length;
}

function query<T extends Record<string, unknown>>(collection: string, filterFn: (item: T) => boolean): T[] {
  const items = findAll<T>(collection);
  return items.filter(filterFn);
}

function paginate<T>(items: T[], page: number = 1, limit: number = 10): { items: T[]; total: number; page: number; totalPages: number } {
  const total = items.length;
  const totalPages = Math.ceil(total / limit);
  const offset = (page - 1) * limit;
  return {
    items: items.slice(offset, offset + limit),
    total,
    page,
    totalPages,
  };
}

function invalidateCache(collection?: string): void {
  if (collection) {
    for (const key of cache.keys()) {
      if (key.startsWith(`${collection}:`)) {
        cache.delete(key);
      }
    }
  } else {
    cache.clear();
  }
}

export const db = {
  findAll,
  findById,
  insert,
  insertMany,
  update,
  remove,
  clearCollection,
  clearAll,
  count,
  query,
  paginate,
  invalidateCache,
  readDb,
  writeDb,
};
