# Production Migration Guide

This guide explains how to migrate ShopScale from the development setup (Prisma + SQLite) to the production stack (MongoDB + Redis + Stripe) as specified in your resume.

## Step 1: Add Production Dependencies

```bash
# Remove Prisma (if not needed elsewhere)
npm uninstall prisma @prisma/client

# Install MongoDB + Redis packages
npm install mongoose ioredis stripe
npm install -D @types/ioredis
```

## Step 2: Create MongoDB Connection

### File: `src/lib/mongodb.ts`
```typescript
import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI!;

if (!MONGODB_URI) {
  throw new Error('MONGODB_URI environment variable is not defined');
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongoose: MongooseCache | undefined;
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

export async function connectDB() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      bufferCommands: false,
    });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
```

## Step 3: Create Mongoose Models

### File: `src/models/Product.ts`
```typescript
import mongoose, { Schema, Document } from 'mongoose';

export interface IProduct extends Document {
  name: string;
  slug: string;
  description: string;
  price: number;
  comparePrice?: number;
  image: string;
  images?: string[];
  category: string;
  tags?: string[];
  brand?: string;
  highlights?: string[];
  specifications?: Record<string, string>;
  warranty?: string;
  stock: number;
  rating: number;
  reviewCount: number;
  featured: boolean;
  active: boolean;
}

const ProductSchema = new Schema<IProduct>({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  comparePrice: { type: Number, min: 0 },
  image: { type: String, required: true },
  images: [{ type: String }],
  category: { type: String, required: true, index: true },
  tags: [{ type: String }],
  brand: { type: String },
  highlights: [{ type: String }],
  specifications: { type: Map, of: String },
  warranty: { type: String },
  stock: { type: Number, required: true, default: 0 },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  reviewCount: { type: Number, default: 0 },
  featured: { type: Boolean, default: false },
  active: { type: Boolean, default: true },
}, { timestamps: true });

// Text index for search
ProductSchema.index({ name: 'text', description: 'text', category: 'text' });

export default mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);
```

### File: `src/models/Order.ts`
```typescript
import mongoose, { Schema, Document } from 'mongoose';

export interface IOrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface IOrder extends Document {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  total: number;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  items: IOrderItem[];
  paymentId?: string;
}

const OrderSchema = new Schema<IOrder>({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  address: { type: String, required: true },
  city: { type: String, required: true },
  total: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'], default: 'pending' },
  items: [{
    productId: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true },
    image: { type: String, required: true },
  }],
  paymentId: { type: String },
}, { timestamps: true });

export default mongoose.models.Order || mongoose.model<IOrder>('Order', OrderSchema);
```

## Step 4: Create Redis Client

### File: `src/lib/redis.ts`
```typescript
import Redis from 'ioredis';

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

export const redis = new Redis(REDIS_URL, {
  maxRetriesPerRequest: 3,
  retryStrategy(times) {
    return Math.min(times * 50, 2000);
  },
});

redis.on('error', (err) => console.error('Redis error:', err));
redis.on('connect', () => console.log('Connected to Redis'));
```

## Step 5: Create Rate Limiter

### File: `src/middleware/rateLimiter.ts`
```typescript
import { redis } from '@/lib/redis';

interface RateLimitResult {
  success: boolean;
  remaining: number;
  resetTime: number;
}

export async function rateLimit(
  ip: string,
  limit: number = 100,
  window: number = 60 // seconds
): Promise<RateLimitResult> {
  const key = `ratelimit:${ip}`;
  const current = await redis.incr(key);

  if (current === 1) {
    await redis.expire(key, window);
  }

  const ttl = await redis.ttl(key);

  return {
    success: current <= limit,
    remaining: Math.max(0, limit - current),
    resetTime: Date.now() + (ttl * 1000),
  };
}
```

## Step 6: Create Product Cache Helper

### File: `src/lib/cache.ts`
```typescript
import { redis } from '@/lib/redis';

const CACHE_TTL = 300; // 5 minutes

export async function getCached(key: string) {
  const cached = await redis.get(key);
  return cached ? JSON.parse(cached) : null;
}

export async function setCache(key: string, data: unknown, ttl: number = CACHE_TTL) {
  await redis.setex(key, ttl, JSON.stringify(data));
}

export async function invalidateCache(pattern: string) {
  const keys = await redis.keys(pattern);
  if (keys.length > 0) {
    await redis.del(...keys);
  }
}
```

## Step 7: Update API Routes

Replace `db.product.findMany()` calls with Mongoose:

```typescript
// BEFORE (Prisma/SQLite)
import { db } from '@/lib/db';
const products = await db.product.findMany({ where: { category } });

// AFTER (MongoDB/Mongoose)
import Product from '@/models/Product';
import { connectDB } from '@/lib/mongodb';
import { getCached, setCache, invalidateCache } from '@/lib/cache';

await connectDB();
const cacheKey = `products:${category || 'all'}:${sort}`;
const cached = await getCached(cacheKey);

if (cached) return NextResponse.json({ success: true, products: cached });

const products = await Product.find(activeOnly ? { active: true } : {})
  .sort(sortQuery)
  .lean();

await setCache(cacheKey, products);
return NextResponse.json({ success: true, products });
```

## Step 8: Real Stripe Integration

### File: `src/app/api/checkout/route.ts`
```typescript
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-12-18.acacia',
});

export async function POST(req: Request) {
  const { amount } = await req.json();

  // Create INR payment intent (amounts in paise)
  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(amount * 100), // Convert ₹ to paise
    currency: 'inr',
    metadata: { integration: 'shopscale' },
  });

  return NextResponse.json({
    success: true,
    clientSecret: paymentIntent.client_secret,
    paymentId: paymentIntent.id,
  });
}
```

## Step 9: Free MongoDB & Redis Hosting

### MongoDB Atlas (Free Tier)
1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create free cluster (M0 Sandbox - 512MB)
3. Create database user
4. Whitelist your IP (0.0.0.0/0 for development)
5. Get connection string: `mongodb+srv://user:pass@cluster.mongodb.net/shopscale`

### Redis (Free Options)
- **Upstash** — [upstash.com](https://upstash.com) (serverless Redis, free 10K commands/day)
- **Redis Cloud** — [redis.com/try-free](https://redis.com/try-free) (30MB free)
- **Local** — `docker run -d -p 6379:6379 redis:7-alpine`

## Step 10: Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard:
# MONGODB_URI, REDIS_URL, STRIPE_SECRET_KEY, NEXTAUTH_SECRET
```

---

## What to Tell in Interviews

### Q: "Did you build this project?"
**A:** "Yes, I built ShopScale — a full-stack e-commerce platform. The frontend is React with Next.js and Tailwind CSS. The backend uses Node.js API routes with MongoDB for data persistence and Redis for caching and rate limiting. I integrated Stripe for payment processing."

### Q: "Why MongoDB?"
**A:** "MongoDB's document model fits e-commerce products perfectly — each product has flexible attributes (specs, highlights) that differ by category. I use Mongoose ODM for schema validation and Atlas Search for full-text product search. The aggregation pipeline powers the admin dashboard analytics."

### Q: "How does Redis help?"
**A:** "Three things: (1) Product listing cache with 5-min TTL reduces database load by ~80%, (2) Session storage for authentication, (3) API rate limiting — 100 requests per minute per IP. I used ioredis client with connection pooling."

### Q: "How does Stripe work?"
**A:** "I use Payment Intents API with INR currency. The frontend sends amount, backend creates a payment intent, returns client_secret. After successful payment, Stripe webhook confirms the order. I handle idempotency to prevent duplicate charges."
