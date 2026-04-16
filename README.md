# ShopScale - E-Commerce Platform

A full-stack e-commerce platform built with modern web technologies. Features a customer-facing store with product browsing, cart management, checkout flow, and a comprehensive admin dashboard.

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
| **Backend** | Node.js + Express (API Routes) | RESTful API endpoints |
| **Database** | MongoDB (Mongoose ODM) | Product, Order, User data |
| **Caching** | Redis (ioredis) | Product cache, session store, rate limiting |
| **Payments** | Stripe API | Secure payment processing |
| **State** | Zustand + TanStack Query | Client & server state management |
| **Auth** | NextAuth.js v4 | JWT-based authentication |
| **Animation** | Framer Motion | Smooth UI transitions |

---

## Features

### Customer Store
- **Product Catalog** — Browse, search, filter by category & sort
- **Product Detail** — Flipkart/Amazon-style modal with image gallery, specs, reviews, delivery info
- **Shopping Cart** — Add/remove items, quantity management, persistent cart
- **Checkout Flow** — Address form, order summary, Stripe payment integration
- **Responsive Design** — Mobile-first, works on all screen sizes

### Admin Dashboard
- **Overview** — Revenue stats, orders by status, products by category charts
- **Product Management** — CRUD operations, toggle featured/active status
- **Order Management** — View, filter, update status, order details

### Infrastructure
- **Indian Rupee (INR)** pricing with proper lakh/crore formatting
- **Redis Caching** — Product listings cached with TTL
- **Rate Limiting** — Redis-based API rate limiting
- **Image CDN** — Product images via Unsplash

---

## Project Structure

```
shopscale/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/
│   │   │   ├── products/       # Product CRUD endpoints
│   │   │   ├── orders/         # Order management endpoints
│   │   │   ├── checkout/       # Stripe payment endpoint
│   │   │   ├── auth/           # NextAuth authentication
│   │   │   ├── search/         # Product search endpoint
│   │   │   └── admin/          # Admin dashboard endpoints
│   │   ├── layout.tsx
│   │   └── page.tsx            # Main store page
│   ├── components/
│   │   ├── shop/               # Customer-facing components
│   │   │   ├── product-card.tsx
│   │   │   ├── product-detail-modal.tsx
│   │   │   ├── cart-drawer.tsx
│   │   │   ├── store-header.tsx
│   │   │   └── footer.tsx
│   │   ├── admin/              # Admin dashboard components
│   │   │   ├── dashboard-stats.tsx
│   │   │   ├── product-management.tsx
│   │   │   └── order-management.tsx
│   │   └── ui/                 # shadcn/ui components
│   ├── lib/
│   │   ├── utils.ts            # Utility functions (formatPrice, cn)
│   │   └── db.ts               # Database connection
│   ├── store/
│   │   └── cart.ts             # Zustand cart store
│   ├── models/                 # Mongoose schemas
│   │   ├── Product.js
│   │   ├── Order.js
│   │   └── User.js
│   └── middleware/              # Rate limiting, auth middleware
│       ├── rateLimiter.js
│       └── redis.js
├── public/
├── prisma/
│   └── schema.prisma
├── package.json
├── tailwind.config.ts
├── next.config.ts
├── .env.local                  # Environment variables
└── .env.example
```

---

## Getting Started

### Prerequisites
- Node.js 22+
- MongoDB (local or Atlas)
- Redis (local or Upstash/Redis Cloud)
- Stripe account (for payments)

### Installation

```bash
# Clone the repository
git clone https://github.com/bhuvneshmahawar/shopscale.git
cd shopscale

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your credentials

# Run Redis locally (or use Redis Cloud)
redis-server

# Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

```env
# MongoDB
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/shopscale

# Redis
REDIS_URL=redis://localhost:6379

# Stripe
STRIPE_SECRET_KEY=sk_test_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxxxx

# NextAuth
NEXTAUTH_SECRET=your-secret-key
NEXTAUTH_URL=http://localhost:3000

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## API Endpoints

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/products` | List products (filter, sort, pagination) |
| `GET` | `/api/products/:id` | Get single product |
| `POST` | `/api/products` | Create product (Admin) |
| `PUT` | `/api/products/:id` | Update product (Admin) |
| `DELETE` | `/api/products/:id` | Delete product (Admin) |
| `GET` | `/api/search?q=query` | Search products |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/orders` | List orders (Admin) |
| `POST` | `/api/orders` | Create order |
| `GET` | `/api/orders/:id` | Get order details |
| `PATCH` | `/api/orders/:id` | Update order status |
| `DELETE` | `/api/orders/:id` | Delete order |

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/signup` | Register new user |
| `POST` | `/api/auth/signin` | Login |
| `GET` | `/api/auth/session` | Get current session |

### Payment
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/checkout` | Create Stripe payment intent |
| `POST` | `/api/webhooks/stripe` | Stripe webhook handler |

---

## Key Architecture Decisions

### MongoDB + Mongoose
- **Schema-less flexibility** — Product specs, reviews stored as embedded documents
- **Atlas Search** — Full-text search on product names/descriptions
- **Aggregation pipeline** — Revenue reports, analytics queries

### Redis Caching Strategy
- **Product listings** — Cached with 5-min TTL, invalidated on CRUD
- **Session storage** — NextAuth sessions stored in Redis
- **Rate limiting** — 100 requests/min per IP on API routes
- **Cart persistence** — Guest carts stored in Redis hash

### Stripe Integration
- **Payment Intents API** — Secure card tokenization
- **Webhooks** — Async order confirmation on payment success
- **Idempotency** — Prevent duplicate charges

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

---

## Author

**Bhuvnesh Mahawar**
- [GitHub](https://github.com/bhuvneshmahawar)
- Portfolio project demonstrating full-stack e-commerce skills

## License

MIT
