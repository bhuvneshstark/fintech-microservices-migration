# ShopScale - E-Commerce Platform

A full-stack e-commerce platform built with modern web technologies. Features a customer-facing store with product browsing, cart management, checkout flow with Stripe payments, and a comprehensive admin dashboard.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=node.js)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb)
![Redis](https://img.shields.io/badge/Redis-7.2-DC382D?logo=redis)
![Stripe](https://img.shields.io/badge/Stripe-API-635BFF?logo=stripe)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | Next.js 16 (App Router) + React 19 | Server-side rendering, routing, UI |
| **Styling** | Tailwind CSS 4 + shadcn/ui | Responsive, accessible components |
| **Language** | TypeScript 5 | Type-safe codebase |
| **Backend** | Node.js (API Routes) | RESTful API endpoints |
| **Database** | MongoDB (Mongoose ODM) | Product, Order, Cart data |
| **Caching** | Redis (ioredis) | Product cache, search results, session store |
| **Payments** | Stripe API | Secure payment processing (INR) |
| **State** | Zustand + TanStack Query | Client & server state management |
| **Animation** | Framer Motion | Smooth UI transitions |

---

## Features

### Customer Store
- **Product Catalog** — Browse, search, filter by category & sort
- **Product Detail** — Flipkart/Amazon-style modal with image gallery, specs, highlights, delivery info
- **Shopping Cart** — Add/remove items, quantity management with Zustand state
- **Checkout Flow** — Address form, order summary, Stripe payment integration
- **Responsive Design** — Mobile-first, works on all screen sizes

### Admin Dashboard
- **Overview** — Revenue stats, orders by status, products by category charts
- **Product Management** — CRUD operations, toggle featured/active status
- **Order Management** — View, filter, update status, order details

### Infrastructure
- **Indian Rupee (INR)** pricing with proper lakh/crore formatting
- **Redis Caching** — Product listings & search results cached with TTL
- **MongoDB Text Search** — Full-text search across product names, descriptions, tags
- **Stripe Payment Intents** — Secure card processing with automatic fallback
- **Connection Pooling** — MongoDB optimized with min/max pool sizes

---

## Project Structure

```
shopscale/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── products/           # Product CRUD endpoints
│   │   │   │   ├── route.ts        # GET (list/filter/sort) + POST (create)
│   │   │   │   └── [id]/route.ts   # GET + PUT + DELETE single product
│   │   │   ├── orders/             # Order management endpoints
│   │   │   │   ├── route.ts        # POST (create) + GET (list)
│   │   │   │   └── [id]/route.ts   # PATCH (status) + DELETE
│   │   │   ├── checkout/route.ts   # Stripe payment endpoint
│   │   │   ├── search/route.ts     # MongoDB text search
│   │   │   ├── seed/route.ts       # Database seeder
│   │   │   └── admin/stats/route.ts # Dashboard analytics
│   │   ├── layout.tsx
│   │   ├── page.tsx                # Main store + admin SPA
│   │   └── globals.css
│   ├── components/
│   │   ├── shop/                   # Customer-facing components
│   │   │   ├── product-card.tsx
│   │   │   ├── product-detail-modal.tsx
│   │   │   ├── cart-drawer.tsx
│   │   │   ├── store-header.tsx
│   │   │   └── footer.tsx
│   │   ├── admin/                  # Admin dashboard components
│   │   │   ├── dashboard-stats.tsx
│   │   │   ├── product-management.tsx
│   │   │   └── order-management.tsx
│   │   └── ui/                     # shadcn/ui components (45+)
│   ├── models/                     # Mongoose schemas
│   │   ├── Product.ts              # Product model with text search index
│   │   ├── Order.ts                # Order model with embedded items
│   │   └── CartItem.ts             # Cart item model
│   ├── lib/
│   │   ├── mongodb.ts              # MongoDB connection (singleton)
│   │   ├── redis.ts                # Redis cache service (ioredis)
│   │   ├── db.ts                   # DB exports & convenience
│   │   └── utils.ts                # Utility functions (formatPrice, cn)
│   ├── store/
│   │   └── cart.ts                 # Zustand cart store
│   └── hooks/                      # Custom React hooks
├── public/
│   └── products/                   # Product images
├── package.json
├── tailwind.config.ts
├── next.config.ts
├── tsconfig.json
├── .env.local                      # Environment variables (gitignored)
└── .env.example                    # Environment template
```

---

## Getting Started

### Prerequisites
- Node.js 18+ (or Bun)
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- Redis (local or [Upstash](https://upstash.com/) / [Redis Cloud](https://redis.com/))
- [Stripe account](https://stripe.com/) (optional — falls back to simulated payments)

### 1. Clone & Install

```bash
git clone https://github.com/bhuvneshmahawar/shopscale.git
cd shopscale

npm install
```

### 2. Set Up Environment Variables

```bash
cp .env.example .env.local
```

Edit `.env.local` with your credentials:

```env
# MongoDB Atlas (Free tier recommended)
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/shopscale

# Redis (Upstash free tier recommended)
REDIS_URL=redis://default:password@redis-xxxxx.upstash.io:6379

# Stripe (Test mode) — optional, app works without it
STRIPE_SECRET_KEY=sk_test_xxxxxxxxxxxxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxxx

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Free Database Setup (5 minutes)

**MongoDB Atlas (Free):**
1. Go to [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create free cluster → Get connection string
3. Add your IP to whitelist (or allow all for dev: `0.0.0.0/0`)
4. Create a database user

**Redis (Upstash Free):**
1. Go to [upstash.com](https://upstash.com)
2. Create free Redis database
3. Copy the Redis URL

**Stripe Test Mode:**
1. Go to [stripe.com](https://stripe.com)
2. Sign up → Get test API keys from Dashboard

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — the app will auto-seed products on first load.

---

## API Endpoints

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/products` | List products (filter, sort, pagination) |
| `GET` | `/api/products/:id` | Get single product (Redis cached) |
| `POST` | `/api/products` | Create product (Admin) |
| `PUT` | `/api/products/:id` | Update product (Admin) |
| `DELETE` | `/api/products/:id` | Delete product (Admin) |
| `GET` | `/api/search?q=query` | Full-text search (MongoDB + Redis) |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/orders` | List orders (Admin) |
| `POST` | `/api/orders` | Create order |
| `PATCH` | `/api/orders/:id` | Update order status |
| `DELETE` | `/api/orders/:id` | Delete order |

### Payment
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/checkout` | Create Stripe payment intent |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/admin/stats` | Dashboard analytics |
| `POST` | `/api/seed` | Seed/reseed products |

---

## Key Architecture Decisions

### MongoDB + Mongoose
- **Schema-less flexibility** — Product specs, highlights stored as arrays/objects
- **Text indexes** — Full-text search across name, description, category, tags
- **Aggregation pipeline** — Revenue reports, analytics via `aggregate()`
- **Connection pooling** — `maxPoolSize: 10, minPoolSize: 2`

### Redis Caching Strategy
- **Product detail pages** — Cached with 5-min TTL
- **Search results** — Cached with 20-sec TTL
- **Cache invalidation** — Pattern-based (`product:*`, `search:*`) on create/update/delete
- **Graceful fallback** — App works even if Redis is unavailable

### Stripe Integration
- **Payment Intents API** — Secure card tokenization
- **Automatic fallback** — Simulated payments when Stripe key is not configured
- **INR currency** — Optimized for Indian market (paisa conversion)

---

## Deployment

### Vercel (Recommended)
```bash
npm i -g vercel
vercel
```

### Docker
```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

### Docker Compose (with MongoDB + Redis)
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - MONGODB_URI=mongodb://mongo:27017/shopscale
      - REDIS_URL=redis://redis:6379
    depends_on:
      - mongo
      - redis

  mongo:
    image: mongo:7
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

volumes:
  mongo_data:
```

---

## Screenshots

The platform includes:
- 🏪 **Store Front** — Hero section, product grid, category filters, search
- 🛒 **Shopping Cart** — Slide-out drawer with quantity controls
- 💳 **Checkout** — Stripe payment integration
- 📊 **Admin Dashboard** — Revenue charts, order management, product CRUD

---

## Author

**Bhuvnesh Mahawar**
- [GitHub](https://github.com/bhuvneshmahawar)

## License

MIT
