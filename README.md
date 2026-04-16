# FineTech — Microservices Migration Dashboard

> Enterprise-grade fintech microservices monitoring and management dashboard, demonstrating a **monolith-to-microservices migration** using **NestJS**, **TypeScript**, **PostgreSQL**, and **Docker**.

![NestJS](https://img.shields.io/badge/NestJS-10-E0234E?logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-7-DC382D?logo=redis&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-API-635BFF?logo=stripe&logoColor=white)

---

## Overview

FineTech is a **portfolio project** that demonstrates migrating a fintech platform from a monolithic architecture to a **microservices architecture**. The project includes:

- **NestJS Microservices Backend** — 4 independent services with shared libraries
- **PostgreSQL Database** — Separate databases per service for data isolation
- **Docker Compose** — Full containerized infrastructure with health checks
- **Next.js Dashboard** — Real-time monitoring, wallet management, and analytics

### Microservices Architecture

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│  API Gateway  │────▶│ Auth Service │────▶│ User Service │────▶│    Nginx     │
│   (Port 3000) │     │  (Port 3001) │     │  (Port 3003) │     │  Reverse     │
│  Proxy/Routing│     │  JWT + OAuth │     │  KYC/Profile │     │   Proxy      │
└──────────────┘     └──────────────┘     └──────────────┘     └──────────────┘
                            │
                            ▼
                     ┌──────────────┐     ┌──────────────┐     ┌──────────────┐
                     │    Redis     │     │ Payment Svc  │     │  PostgreSQL  │
                     │  (Rate Limit)│     │  (Port 3002) │     │    (16)      │
                     │  (Sessions)  │     │   Stripe API │     │  3 Databases │
                     └──────────────┘     └──────────────┘     └──────────────┘
```

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Backend Framework** | NestJS 10 | Microservices with modules, guards, interceptors |
| **Language** | TypeScript 5 | End-to-end type safety |
| **Database** | PostgreSQL 16 | Persistent storage with per-service isolation |
| **ORM** | Prisma | Type-safe database access |
| **Containerization** | Docker + Docker Compose | Multi-container orchestration |
| **Reverse Proxy** | Nginx | API Gateway routing, rate limiting, security headers |
| **Caching** | Redis 7 | Rate limiting, session management |
| **Payments** | Stripe API | Payment processing with webhooks |
| **Authentication** | JWT + OAuth 2.0 | Google & GitHub OAuth strategies |
| **Frontend** | Next.js 16 (App Router) | Dashboard UI with server-side rendering |
| **Styling** | Tailwind CSS 4 + shadcn/ui | Responsive, accessible component library |
| **Charts** | Recharts | Analytics visualizations |
| **Animations** | Framer Motion | Smooth UI transitions |

---

## Features

### Dashboard
- **Overview** — Wallet balance, quick send, revenue charts, service health, recent activity
- **Transactions** — Real-time transaction monitoring with status filters
- **Payments** — Payment tracking with Stripe integration (UPI, Card, NetBanking, Wallet)
- **Users** — User management with KYC verification status, search, role management
- **Services** — Microservice health monitoring with uptime, response time, error tracking
- **Analytics** — Revenue trends, transaction volumes, payment method breakdowns, service latency

### Wallet & Payments
- **Send/Request Money** — Peer-to-peer transfers with multiple payment methods
- **Wallet Management** — Real-time balance tracking with credit/debit history
- **Quick Send** — One-tap transfers to recent contacts
- **Money Requests** — Request money from other users with pending/approval flow

### NestJS Microservices
- **Auth Service** — JWT authentication, Google/GitHub OAuth, local strategy, password hashing
- **Payment Service** — Stripe payment processing, refund handling, webhook support
- **User Service** — User CRUD, KYC verification, address management
- **API Gateway** — Request proxying, logging interceptor, rate limiting, health checks

### Infrastructure
- **Docker Compose** — 6-container setup (PostgreSQL, Redis, Gateway, Auth, Payment, User)
- **Multi-stage Dockerfile** — Development, build, and production stages
- **Health Checks** — Container-level and application-level health monitoring
- **Nginx Reverse Proxy** — Rate limiting, security headers, Gzip compression, upstream routing
- **Database-per-Service** — 3 separate PostgreSQL databases (auth, payment, user)

---

## Project Structure

```
fintech-microservices-migration/
├── src/                              # Next.js Dashboard (Frontend)
│   ├── app/
│   │   ├── layout.tsx                # Root layout with metadata
│   │   ├── page.tsx                  # Main dashboard (6 tabs)
│   │   ├── globals.css               # Global styles
│   │   └── api/                      # Dashboard API routes
│   │       ├── health/route.ts       # Service health check
│   │       ├── dashboard/route.ts    # Dashboard stats & analytics
│   │       ├── transactions/route.ts # Transaction management
│   │       ├── payments/route.ts     # Payment tracking
│   │       ├── users/route.ts        # User management
│   │       ├── transfer/route.ts     # Money transfer (wallet)
│   │       ├── request/route.ts      # Money request handling
│   │       ├── services/route.ts     # Service health data
│   │       ├── analytics/route.ts    # Analytics & charts data
│   │       └── seed/route.ts         # Database seeder
│   ├── components/
│   │   └── ui/                       # shadcn/ui components (45+)
│   ├── lib/
│   │   ├── prisma.ts                 # Prisma client singleton
│   │   ├── seed.ts                   # Database seed script
│   │   └── utils.ts                  # Utility functions
│   └── hooks/                        # Custom React hooks
│
├── fintech-microservices/            # NestJS Microservices (Backend)
│   ├── auth-service/                 # Authentication microservice
│   │   └── src/auth/
│   │       ├── auth.module.ts        # NestJS module
│   │       ├── auth.controller.ts    # REST endpoints
│   │       ├── auth.service.ts       # Business logic
│   │       ├── guards/               # JWT, Local auth guards
│   │       ├── strategies/           # JWT, Google, GitHub OAuth
│   │       └── dto/                  # Request validation DTOs
│   │
│   ├── payment-service/              # Payment processing microservice
│   │   └── src/payment/
│   │       ├── payment.module.ts
│   │       ├── payment.controller.ts
│   │       ├── payment.service.ts
│   │       ├── stripe/               # Stripe integration
│   │       └── dto/
│   │
│   ├── user-service/                 # User management microservice
│   │   └── src/user/
│   │       ├── user.module.ts
│   │       ├── user.controller.ts
│   │       ├── user.service.ts
│   │       └── dto/
│   │
│   ├── api-gateway/                  # API Gateway with Nginx proxy
│   │   └── src/
│   │       ├── main.ts               # Bootstrap with Swagger docs
│   │       ├── app.module.ts
│   │       ├── proxy.controller.ts   # Request proxying
│   │       └── proxy.module.ts
│   │
│   ├── libs/common/                  # Shared library
│   │   └── src/
│   │       ├── guards/               # Roles guard, JWT auth guard
│   │       ├── interceptors/         # Logging interceptor
│   │       ├── decorators/           # Rate limit, Public decorators
│   │       ├── filters/              # HTTP exception filter
│   │       ├── interfaces/           # User, Auth, Payment interfaces
│   │       └── utils/                # Password hashing
│   │
│   ├── scripts/init-db.sql           # PostgreSQL initialization (3 databases)
│   ├── docker-compose.yml            # 6-container orchestration
│   ├── Dockerfile                    # Multi-stage build (dev → build → prod)
│   ├── nginx.conf                    # Nginx reverse proxy config
│   └── package.json                  # Workspace monorepo config
│
├── mini-services/                    # Lightweight data services for dashboard
│   ├── auth-service/index.ts
│   ├── payment-service/index.ts
│   ├── transaction-service/index.ts
│   └── api-gateway/index.ts
│
├── prisma/
│   └── schema.prisma                 # Database schema (7 FinTech models)
│
├── public/                           # Static assets
├── package.json                      # Dashboard dependencies
├── tailwind.config.ts
├── next.config.ts
└── tsconfig.json
```

---

## Database Schema

| Model | Service | Description |
|-------|---------|-------------|
| `FinUser` | auth, user | Users with wallet balance, KYC, roles |
| `FinTransaction` | transaction | Financial transactions (transfer, payment, refund) |
| `FinPayment` | payment | Stripe payment records with order IDs |
| `WalletTransaction` | — | Wallet credit/debit history with running balance |
| `MoneyRequest` | — | P2P money requests with approval flow |
| `ServiceHealth` | gateway | Microservice health metrics |
| `AuditLog` | gateway | System audit trail |

### PostgreSQL Databases (Docker)

```sql
CREATE DATABASE fintech_auth;     -- auth-service
CREATE DATABASE fintech_payment;  -- payment-service
CREATE DATABASE fintech_user;     -- user-service
```

---

## Docker Setup

### Docker Compose Services

| Service | Image | Port | Purpose |
|---------|-------|------|---------|
| `postgres` | postgres:16-alpine | 5432 | 3 databases with health checks |
| `redis` | redis:7-alpine | 6379 | Rate limiting, sessions (AOF persistence) |
| `api-gateway` | NestJS (build) | 3000 | Request routing, Nginx proxy |
| `auth-service` | NestJS (build) | 3001 | JWT + OAuth authentication |
| `payment-service` | NestJS (build) | 3002 | Stripe payment processing |
| `user-service` | NestJS (build) | 3003 | User management, KYC |

### Quick Start with Docker

```bash
# Clone the repository
git clone https://github.com/bhuvneshstark/fintech-microservices-migration.git
cd fintech-microservices-migration

# Navigate to microservices
cd fintech-microservices

# Copy environment template
cp .env.example .env

# Start all services
docker-compose up --build -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

### Environment Variables

```env
# PostgreSQL
POSTGRES_USER=fintech_user
POSTGRES_PASSWORD=fintech_pass
POSTGRES_DB=fintech_main

# JWT
JWT_ACCESS_SECRET=your-jwt-access-secret
JWT_REFRESH_SECRET=your-jwt-refresh-secret
JWT_ACCESS_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d

# OAuth (optional)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret

# Stripe
STRIPE_SECRET_KEY=sk_test_xxxxxxxxxxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxx

# Rate Limiting
RATE_LIMIT_TTL=60
RATE_LIMIT_MAX=100
```

---

## Dashboard Quick Start (Development)

### Prerequisites
- Node.js 18+ or [Bun](https://bun.sh/)
- Prisma CLI

### Installation

```bash
# Clone the repository
git clone https://github.com/bhuvneshstark/fintech-microservices-migration.git
cd fintech-microservices-migration

# Install dependencies
npm install

# Set up database
cp .env.example .env.local
echo "DATABASE_URL=file:./dev.db" > .env.local
npx prisma db push
npx prisma generate

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — the dashboard auto-seeds on first load.

---

## NestJS Microservices Details

### Auth Service (Port 3001)
- **JWT Strategy** — Access + refresh tokens with configurable expiration
- **Local Strategy** — Email/password authentication with bcrypt hashing
- **Google OAuth** — Google sign-in with profile information
- **GitHub OAuth** — GitHub sign-in for developer users
- **Guards** — JWT auth guard, local auth guard, roles-based authorization
- **Rate Limiting** — Redis-backed rate limiting (100 req/min)

### Payment Service (Port 3002)
- **Stripe Integration** — Payment intents, refund processing
- **Webhook Handler** — Real-time payment status updates
- **Multi-method** — UPI, Card, NetBanking, Wallet support
- **DTOs** — Create payment, refund payment with validation

### User Service (Port 3003)
- **User CRUD** — Create, read, update, delete operations
- **KYC Verification** — Document verification workflow
- **Address Management** — Multiple addresses per user
- **Profile Management** — Update profile, change password

### API Gateway (Port 3000)
- **Reverse Proxy** — Routes requests to appropriate services
- **Logging Interceptor** — Request/response logging
- **Health Checks** — `/health` endpoint for all services
- **Swagger Documentation** — Auto-generated API docs

### Shared Library (libs/common)
- **Guards** — JWT auth, roles authorization
- **Interceptors** — Logging, transform
- **Decorators** — Rate limit, public route
- **Filters** — HTTP exception handling
- **Interfaces** — User, Auth, Payment TypeScript interfaces
- **Utils** — Password hashing (bcrypt)

---

## API Endpoints

### Dashboard API

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Service health status |
| `GET` | `/api/dashboard` | Dashboard stats, wallet, activity |
| `GET` | `/api/transactions` | List transactions (filter by status) |
| `GET` | `/api/payments` | List payments |
| `GET` | `/api/users` | List users (search, filter) |
| `POST` | `/api/transfer` | Send money (wallet transfer) |
| `GET` | `/api/transfer` | Get wallet balance & activity |
| `POST` | `/api/request` | Request money from user |
| `GET` | `/api/services` | Service health metrics |
| `GET` | `/api/services/logs` | Service audit logs |
| `GET` | `/api/analytics` | Revenue, volume, payment analytics |
| `POST` | `/api/seed` | Seed database with sample data |

### NestJS Microservices API (via API Gateway)

| Method | Endpoint | Service | Description |
|--------|----------|---------|-------------|
| `POST` | `/auth/register` | Auth | Register new user |
| `POST` | `/auth/login` | Auth | Login with email/password |
| `POST` | `/auth/refresh` | Auth | Refresh access token |
| `GET` | `/auth/profile` | Auth | Get current user profile |
| `GET` | `/auth/google` | Auth | Google OAuth redirect |
| `GET` | `/auth/github` | Auth | GitHub OAuth redirect |
| `POST` | `/payments/create` | Payment | Create payment intent |
| `POST` | `/payments/refund` | Payment | Refund payment |
| `GET` | `/payments/:id` | Payment | Get payment details |
| `GET` | `/users` | User | List all users |
| `GET` | `/users/:id` | User | Get user by ID |
| `PUT` | `/users/:id` | User | Update user profile |
| `POST` | `/users/:id/kyc` | User | Submit KYC verification |

---

## Key Architecture Decisions

### Why NestJS?
- **Modular architecture** — Each service is a self-contained NestJS module
- **Dependency injection** — Clean separation of concerns with DI container
- **Guards & Interceptors** — Declarative authentication, logging, and rate limiting
- **DTOs & Pipes** — Automatic request validation with class-validator
- **Swagger** — Auto-generated API documentation

### Why PostgreSQL?
- **Database-per-service** — Each microservice has its own database for isolation
- **ACID compliance** — Financial transactions require strong consistency
- **JSON support** — Flexible schema for metadata fields
- **Connection pooling** — PgBassador-compatible configuration

### Why Docker?
- **Reproducible builds** — Multi-stage Dockerfile for consistent deployments
- **Service isolation** — Each service runs in its own container
- **Health checks** — Automatic container restart on failure
- **Easy scaling** — Scale individual services independently

---

## Security Features

- **JWT Authentication** — Access + refresh token pattern
- **OAuth 2.0** — Google and GitHub social login
- **bcrypt Password Hashing** — Secure password storage
- **Rate Limiting** — Redis-backed per-IP rate limiting
- **Security Headers** — X-Frame-Options, XSS Protection, HSTS via Nginx
- **CORS** — Configured cross-origin resource sharing
- **Input Validation** — DTO-based request validation with class-validator

---

## Author

**Bhuvnesh Mahawar**
- [GitHub](https://github.com/bhuvneshstark)

## License

MIT
