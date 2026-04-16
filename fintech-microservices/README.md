# 🏦 FineTech Microservices Migration

<p align="center">
  <img src="https://img.shields.io/badge/NestJS-10.x-E0234E?style=for-the-badge&logo=nestjs&logoColor=white" alt="NestJS" />
  <img src="https://img.shields.io/badge/TypeScript-5.3-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker" />
  <img src="https://img.shields.io/badge/Redis-7-DC382D?style=for-the-badge&logo=redis&logoColor=white" alt="Redis" />
  <img src="https://img.shields.io/badge/JWT-Authentication-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white" alt="JWT" />
  <img src="https://img.shields.io/badge/OAuth2-Google%20%7C%20GitHub-4285F4?style=for-the-badge&logo=google&logoColor=white" alt="OAuth2" />
  <img src="https://img.shields.io/badge/Stripe-Payments-635FF9?style=for-the-badge&logo=stripe&logoColor=white" alt="Stripe" />
  <img src="https://img.shields.io/badge/Prisma-ORM-2D3748?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma" />
  <img src="https://img.shields.io/badge/Nginx-Reverse_Proxy-009639?style=for-the-badge&logo=nginx&logoColor=white" alt="Nginx" />
</p>

> A production-grade microservices architecture for a fintech platform, demonstrating a monolith-to-microservices migration using **NestJS**, **TypeScript**, **PostgreSQL**, **Docker**, and **Redis**.

---

## 📐 Architecture Overview

```
                        ┌─────────────┐
                        │   Nginx     │
                        │  Reverse    │
                        │   Proxy     │
                        └──────┬──────┘
                               │
                    ┌──────────▼──────────┐
                    │   API Gateway       │
                    │   (NestJS)          │
                    │   Port: 3000        │
                    │                     │
                    │  • Service Discovery│
                    │  • Request Routing  │
                    │  • Rate Limiting    │
                    │  • Swagger Docs     │
                    └──┬──────┬──────┬───┘
                       │      │      │
            ┌──────────▼┐ ┌──▼─────▼┐ ┌▼──────────┐
            │  Auth      │ │ Payment  │ │  User      │
            │  Service   │ │ Service  │ │  Service   │
            │  Port:3001 │ │ Port:3002│ │  Port:3003 │
            └──────┬─────┘ └────┬─────┘ └─────┬─────┘
                   │            │             │
         ┌─────────▼────────────▼─────────────▼─────────┐
         │            PostgreSQL 16 (3 databases)        │
         │  • fintech_auth  • fintech_payment            │
         │  • fintech_user                               │
         └───────────────────────────────────────────────┘
         ┌───────────────────────────────────────────────┐
         │            Redis 7 (Cache / Rate Limiting)    │
         └───────────────────────────────────────────────┘
```

---

## 🚀 Microservices

### 1. API Gateway (`api-gateway/`)
- **Port:** 3000
- **Responsibilities:** Service discovery, request routing, reverse proxy, rate limiting
- **Features:**
  - Dynamic proxy to auth, payment, and user services
  - Health check aggregation
  - Swagger/OpenAPI documentation hub (`/api/docs`)
  - Service registry dashboard

### 2. Auth Service (`auth-service/`)
- **Port:** 3001
- **Responsibilities:** Authentication, authorization, OAuth2, user session management
- **Features:**
  - JWT access/refresh token authentication
  - OAuth2 — Google & GitHub login
  - Local strategy email/password authentication
  - Token rotation with refresh tokens
  - Role-based access control (ADMIN, USER, MANAGER)
  - Rate limiting on login/register endpoints
  - Audit logging
  - Swagger docs (`/auth/docs`)

### 3. Payment Service (`payment-service/`)
- **Port:** 3002
- **Responsibilities:** Payment processing, Stripe integration, refunds
- **Features:**
  - Stripe PaymentIntent integration
  - Payment creation with client secret
  - Full/partial refund processing
  - Transaction history tracking
  - Payment method management
  - Stripe webhook handling
  - Payment statistics
  - Swagger docs (`/payments/docs`)

### 4. User Service (`user-service/`)
- **Port:** 3003
- **Responsibilities:** User profile management, addresses, KYC verification
- **Features:**
  - User profile CRUD operations
  - Address management (multiple addresses, default selection)
  - KYC document submission (Aadhaar, PAN, Passport, Voter ID)
  - KYC verification workflow (Pending → Verified/Rejected)
  - Account status management (Active, Inactive, Suspended)
  - User search and pagination
  - Swagger docs (`/users/docs`)

---

## 🛠 Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| **NestJS** | 10.x | Backend microservices framework |
| **TypeScript** | 5.3 | Type-safe language |
| **PostgreSQL** | 16 | Primary database (3 separate DBs) |
| **Redis** | 7 | Caching, rate limiting, sessions |
| **Docker** | 24+ | Containerization & orchestration |
| **Nginx** | 1.25 | Reverse proxy, load balancing, rate limiting |
| **Prisma** | 5.x | TypeScript ORM for PostgreSQL |
| **Stripe** | 14.x | Payment gateway integration |
| **Passport.js** | 0.7 | Authentication strategies (JWT, Google, GitHub) |
| **Swagger** | 7.x | API documentation |

---

## 🏃 Quick Start with Docker

### Prerequisites
- Docker & Docker Compose installed
- (Optional) Google/GitHub OAuth credentials

### 1. Clone and Configure

```bash
# Copy the environment template
cp .env.example .env

# Edit environment variables
nano .env
```

### 2. Start All Services

```bash
# Build and start all containers
docker-compose up --build -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

### 3. Access Services

| Service | URL |
|---|---|
| **Nginx Proxy** | `http://localhost:3000` |
| **API Gateway** | `http://localhost:3000/api/docs` |
| **Auth Service** | `http://localhost:3001/auth/docs` |
| **Payment Service** | `http://localhost:3002/payments/docs` |
| **User Service** | `http://localhost:3003/users/docs` |

---

## 📡 API Documentation

Each microservice has its own Swagger documentation:

- **API Gateway:** `http://localhost:3000/api/docs` — Central routing & service discovery
- **Auth Service:** `http://localhost:3001/auth/docs` — Authentication endpoints
- **Payment Service:** `http://localhost:3002/payments/docs` — Payment processing endpoints
- **User Service:** `http://localhost:3003/users/docs` — User management endpoints

### Key API Endpoints

**Authentication:**
```
POST   /auth/register       — Register new user
POST   /auth/login           — Login with email/password
POST   /auth/refresh         — Refresh access token
POST   /auth/logout          — Logout (revoke tokens)
GET    /auth/me              — Get current user profile
GET    /auth/google          — Google OAuth2 redirect
GET    /auth/github          — GitHub OAuth2 redirect
```

**Payments:**
```
POST   /payments/create      — Create payment (Stripe PaymentIntent)
GET    /payments/:id         — Get payment details
GET    /payments             — List payments (paginated)
POST   /payments/refund      — Process refund
GET    /payments/transactions — Transaction history
GET    /payments/methods     — Saved payment methods
GET    /payments/stats       — Payment statistics
POST   /payments/webhook/stripe — Stripe webhook handler
```

**Users:**
```
GET    /users/me             — Get current user profile
PUT    /users/me             — Update profile
GET    /users                — List users (Admin)
POST   /users/addresses      — Add address
PUT    /users/addresses/:id  — Update address
DELETE /users/addresses/:id  — Delete address
POST   /users/kyc            — Submit KYC document
GET    /users/kyc            — Get KYC records
```

---

## 📂 Project Structure

```
fintech-microservices/
├── api-gateway/                  # API Gateway service
│   └── src/
│       ├── main.ts               # Bootstrap, Swagger, CORS
│       ├── app.module.ts         # Root module
│       ├── app.controller.ts     # Health, service discovery
│       ├── proxy.controller.ts   # Dynamic reverse proxy
│       └── proxy.module.ts       # HTTP proxy module
│
├── auth-service/                 # Authentication service
│   ├── prisma/schema.prisma      # Users, tokens, OAuth, audit
│   └── src/
│       ├── main.ts
│       ├── app.module.ts
│       ├── prisma/               # Prisma service & module
│       └── auth/
│           ├── auth.module.ts
│           ├── auth.controller.ts
│           ├── auth.service.ts
│           ├── dto/              # Login, Register, Refresh DTOs
│           ├── strategies/       # JWT, Google, GitHub strategies
│           └── guards/           # Local auth guard
│
├── payment-service/              # Payment processing service
│   ├── prisma/schema.prisma      # Payments, transactions, methods
│   └── src/
│       ├── main.ts
│       ├── app.module.ts
│       ├── prisma/
│       └── payment/
│           ├── payment.module.ts
│           ├── payment.controller.ts
│           ├── payment.service.ts
│           ├── dto/              # Create, Refund DTOs
│           └── stripe/           # Stripe service
│
├── user-service/                 # User management service
│   ├── prisma/schema.prisma      # Users, addresses, KYC
│   └── src/
│       ├── main.ts
│       ├── app.module.ts
│       ├── prisma/
│       └── user/
│           ├── user.module.ts
│           ├── user.controller.ts
│           ├── user.service.ts
│           └── dto/              # Update user, Address, KYC DTOs
│
├── libs/common/                  # Shared library
│   └── src/
│       ├── index.ts              # Barrel exports
│       ├── decorators/           # @Public(), @RateLimit()
│       ├── guards/               # JwtAuthGuard, RolesGuard
│       ├── filters/              # HttpExceptionFilter
│       ├── interceptors/         # LoggingInterceptor
│       ├── interfaces/           # User, Auth, Payment interfaces
│       └── utils/                # hashPassword, comparePassword
│
├── scripts/
│   └── init-db.sql               # PostgreSQL initialization
│
├── docker-compose.yml            # Multi-container orchestration
├── Dockerfile                    # Multi-stage build
├── nginx.conf                    # Nginx reverse proxy config
├── package.json                  # Workspace configuration
└── tsconfig.json                 # TypeScript configuration
```

---

## 🔒 Security Features

- **JWT Authentication** — Access + refresh tokens with rotation
- **OAuth2** — Google & GitHub social login
- **Role-Based Access Control** — ADMIN, USER, MANAGER roles
- **Rate Limiting** — Per-endpoint configurable limits
- **Password Hashing** — bcrypt with 12 salt rounds
- **Audit Logging** — Track all auth events
- **Nginx Security Headers** — X-Frame-Options, HSTS, XSS protection
- **CORS Configuration** — Credential-aware cross-origin support

---

## 🐳 Docker Configuration

The multi-stage Dockerfile provides:
- **Base stage:** Node.js 20 Alpine with build dependencies
- **Development stage:** Hot-reload with `nest start --watch`
- **Builder stage:** Optimized production builds per service
- **Production stage:** Minimal image with `tini` init system

Docker Compose includes:
- PostgreSQL 16 with health checks and init script
- Redis 7 with AOF persistence and LRU eviction
- All 4 NestJS services with dependency ordering
- Named volumes for data persistence
- Bridge networking for inter-service communication

---

## 👨‍💻 Author

**Bhuvnesh Mahawar**
Full-Stack Developer | NestJS • TypeScript • PostgreSQL • Docker

---

## 📄 License

MIT License — see [LICENSE](./LICENSE) for details.
