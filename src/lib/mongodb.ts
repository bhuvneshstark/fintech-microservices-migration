import mongoose from "mongoose";
import { join } from "path";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";

const MONGODB_URI = process.env.MONGODB_URI;

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongoose: MongooseCache | undefined;
}

let cached: MongooseCache = global.mongoose || { conn: null, promise: null };

if (!global.mongoose) {
  global.mongoose = cached;
}

// Fallback: JSON file-based database when MongoDB is not available
const DB_DIR = join(process.cwd(), "db");
const DB_FILE = join(DB_DIR, "data.json");

interface JsonDB {
  products: Record<string, unknown>[];
  orders: Record<string, unknown>[];
  cartItems: Record<string, unknown>[];
}

function getJsonDB(): JsonDB {
  if (!existsSync(DB_DIR)) mkdirSync(DB_DIR, { recursive: true });
  if (!existsSync(DB_FILE)) {
    const empty: JsonDB = { products: [], orders: [], cartItems: [] };
    writeFileSync(DB_FILE, JSON.stringify(empty, null, 2));
    return empty;
  }
  return JSON.parse(readFileSync(DB_FILE, "utf-8"));
}

function saveJsonDB(db: JsonDB): void {
  if (!existsSync(DB_DIR)) mkdirSync(DB_DIR, { recursive: true });
  writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

export function isUsingFallback(): boolean {
  return !MONGODB_URI;
}

// Lightweight in-memory cache for JSON fallback
const memoryCache = new Map<string, unknown>();

export async function connectDB(): Promise<typeof mongoose> {
  if (cached.conn) {
    return cached.conn;
  }

  if (!MONGODB_URI) {
    // No MongoDB — use fallback (app will use jsonFallback helpers)
    console.log("⚠️ MongoDB not configured — using local JSON storage");
    return null as unknown as typeof mongoose;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10,
      minPoolSize: 2,
    };

    cached.promise = mongoose
      .connect(MONGODB_URI, opts)
      .then((mongoose) => {
        console.log("✅ MongoDB connected successfully");
        return mongoose;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}

// ===== JSON Fallback Database Operations =====
// These are used when MongoDB is not available

export const jsonDB = {
  // Products
  async findProducts(filter: Record<string, unknown> = {}, sort: Record<string, 1 | -1> = { createdAt: -1 }, skip = 0, limit = 20) {
    const db = getJsonDB();
    let results = [...db.products];

    // Apply filters
    if (filter.active !== undefined) results = results.filter((p: any) => p.active === filter.active);
    if (filter.category) results = results.filter((p: any) => p.category === filter.category);
    if (filter.featured) results = results.filter((p: any) => p.featured === filter.featured);
    if (filter.stock !== undefined) results = results.filter((p: any) => p.stock <= (filter.stock as number));

    // Apply sort
    const sortKey = Object.keys(sort)[0] || "createdAt";
    const sortDir = sort[sortKey] || -1;
    results.sort((a: any, b: any) => {
      const av = a[sortKey], bv = b[sortKey];
      if (av < bv) return -1 * sortDir;
      if (av > bv) return 1 * sortDir;
      return 0;
    });

    return results.slice(skip, skip + limit);
  },

  async findProductById(id: string) {
    const db = getJsonDB();
    return db.products.find((p: any) => p.id === id || p._id === id) || null;
  },

  async countProducts(filter: Record<string, unknown> = {}) {
    const results = await this.findProducts(filter);
    return results.length;
  },

  async createProduct(data: Record<string, unknown>) {
    const db = getJsonDB();
    const id = (data.id as string) || `prod_${Date.now()}`;
    const product = { ...data, _id: id, id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    db.products.push(product);
    saveJsonDB(db);
    return product;
  },

  async insertManyProducts(products: Record<string, unknown>[]) {
    const db = getJsonDB();
    const now = Date.now();
    const newProducts = products.map((p, i) => {
      const id = (p.id as string) || `prod_${now}_${i}_${Math.random().toString(36).slice(2)}`;
      return { ...p, _id: id, id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    });
    db.products.push(...newProducts);
    saveJsonDB(db);
    return newProducts;
  },

  async updateProduct(id: string, data: Record<string, unknown>) {
    const db = getJsonDB();
    const idx = db.products.findIndex((p: any) => p.id === id || p._id === id);
    if (idx === -1) return null;
    db.products[idx] = { ...db.products[idx], ...data, updatedAt: new Date().toISOString() };
    saveJsonDB(db);
    return db.products[idx];
  },

  async deleteProduct(id: string) {
    const db = getJsonDB();
    const idx = db.products.findIndex((p: any) => p.id === id || p._id === id);
    if (idx === -1) return null;
    db.products.splice(idx, 1);
    saveJsonDB(db);
    return true;
  },

  async deleteManyProducts() {
    const db = getJsonDB();
    db.products = [];
    saveJsonDB(db);
  },

  // Orders
  async findOrders(sort: Record<string, 1 | -1> = { createdAt: -1 }, limit = 50) {
    const db = getJsonDB();
    const sortKey = Object.keys(sort)[0] || "createdAt";
    const sortDir = sort[sortKey] || -1;
    const results = [...db.orders].sort((a: any, b: any) => {
      const av = new Date(a[sortKey]).getTime(), bv = new Date(b[sortKey]).getTime();
      return (av - bv) * sortDir;
    });
    return results.slice(0, limit);
  },

  async findOrderById(id: string) {
    const db = getJsonDB();
    return db.orders.find((o: any) => o.id === id || o._id === id) || null;
  },

  async countOrders() {
    const db = getJsonDB();
    return db.orders.length;
  },

  async createOrder(data: Record<string, unknown>) {
    const db = getJsonDB();
    const id = (data.id as string) || `ord_${Date.now()}`;
    const order = { ...data, _id: id, id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    db.orders.push(order);
    saveJsonDB(db);
    return order;
  },

  async updateOrder(id: string, data: Record<string, unknown>) {
    const db = getJsonDB();
    const idx = db.orders.findIndex((o: any) => o.id === id || o._id === id);
    if (idx === -1) return null;
    db.orders[idx] = { ...db.orders[idx], ...data, updatedAt: new Date().toISOString() };
    saveJsonDB(db);
    return db.orders[idx];
  },

  async deleteOrder(id: string) {
    const db = getJsonDB();
    const idx = db.orders.findIndex((o: any) => o.id === id || o._id === id);
    if (idx === -1) return null;
    db.orders.splice(idx, 1);
    saveJsonDB(db);
    return true;
  },

  async deleteManyOrders() {
    const db = getJsonDB();
    db.orders = [];
    saveJsonDB(db);
  },

  async aggregateOrders() {
    const db = getJsonDB();
    const totalRevenue = db.orders.reduce((sum: number, o: any) => sum + (o.total || 0), 0);
    const ordersByStatus: Record<string, number> = {};
    db.orders.forEach((o: any) => {
      ordersByStatus[o.status || "pending"] = (ordersByStatus[o.status || "pending"] || 0) + 1;
    });
    return { totalRevenue, ordersByStatus };
  },

  // Cart Items
  async deleteManyCartItems() {
    const db = getJsonDB();
    db.cartItems = [];
    saveJsonDB(db);
  },
};

export default connectDB;
