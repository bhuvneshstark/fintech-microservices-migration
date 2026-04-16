// Pure in-memory database - no filesystem operations
// Data persists as long as the server process is running

interface CacheEntry {
  data: unknown;
  expiry: number;
}

const store: Record<string, unknown[]> = {
  users: [],
  transactions: [],
  payments: [],
  auditLogs: [],
  serviceHealth: [],
  walletTransactions: [],
  moneyRequests: [],
};

const cache = new Map<string, CacheEntry>();
const CACHE_TTL = 5000; // 5 seconds

// ─── CRUD Operations ───────────────────────────────

function findAll<T>(collection: string): T[] {
  const cacheKey = `${collection}:all`;
  const cached = cache.get(cacheKey);
  if (cached && cached.expiry > Date.now()) {
    return cached.data as T[];
  }
  const items = (store[collection] || []) as T[];
  cache.set(cacheKey, { data: items, expiry: Date.now() + CACHE_TTL });
  return items;
}

function findById<T extends { id: string }>(collection: string, id: string): T | undefined {
  const items = findAll<T>(collection);
  return items.find((item) => item.id === id);
}

function insert<T extends { id: string }>(collection: string, item: T): T {
  if (!store[collection]) store[collection] = [];
  (store[collection] as T[]).push(item);
  invalidateCache(collection);
  return item;
}

function insertMany<T extends { id: string }>(collection: string, items: T[]): T[] {
  if (!store[collection]) store[collection] = [];
  (store[collection] as T[]).push(...items);
  invalidateCache(collection);
  return items;
}

function update<T extends { id: string }>(collection: string, id: string, updates: Partial<T>): T | undefined {
  const items = (store[collection] || []) as T[];
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return undefined;
  items[index] = { ...items[index], ...updates };
  store[collection] = items;
  invalidateCache(collection);
  return items[index];
}

function remove(collection: string, id: string): boolean {
  const items = store[collection] || [];
  const index = items.findIndex((item: { id: string }) => item.id === id);
  if (index === -1) return false;
  items.splice(index, 1);
  store[collection] = items;
  invalidateCache(collection);
  return true;
}

function clearCollection(collection: string): void {
  store[collection] = [];
  invalidateCache(collection);
}

function clearAll(): void {
  store.users = [];
  store.transactions = [];
  store.payments = [];
  store.auditLogs = [];
  store.serviceHealth = [];
  store.walletTransactions = [];
  store.moneyRequests = [];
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

function readDb(): Record<string, unknown[]> {
  return { ...store };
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
  writeDb: () => {}, // no-op for in-memory
};
