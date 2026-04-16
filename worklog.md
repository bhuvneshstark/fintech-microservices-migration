---
Task ID: 1
Agent: Main
Task: Convert ShopScale from SQLite/Prisma to MongoDB (Mongoose) + Redis (ioredis) for GitHub deployment

Work Log:
- Installed mongoose@9.4.1 and ioredis@5.10.1 packages
- Created src/lib/mongodb.ts - MongoDB singleton connection with connection pooling
- Created src/lib/redis.ts - Redis cache service with TTL, pattern invalidation, graceful fallback
- Updated src/lib/db.ts - Replaced Prisma client exports with MongoDB+Redis exports
- Created src/models/Product.ts - Mongoose schema with text search indexes
- Created src/models/Order.ts - Mongoose schema with embedded OrderItem subdocuments
- Created src/models/CartItem.ts - Mongoose schema for cart items
- Updated all 7 API routes from Prisma to Mongoose (products, orders, search, checkout, seed, admin/stats)
- Updated checkout route with real Stripe PaymentIntents API + fallback simulation
- Updated product-detail-modal.tsx to handle both JSON string and array formats from MongoDB
- Updated store-header.tsx Product interface to match ProductDetailType
- Fixed TypeScript errors (Stripe API version, type mismatches)
- Deleted old src/lib/cache.ts (in-memory cache replaced by Redis)
- Removed Prisma from package.json, added mongoose, ioredis, stripe
- Updated .gitignore to exclude prisma/, db/, skills/, examples/, dev files
- Updated README.md with accurate project structure, Docker Compose, setup guide
- Updated .env and .env.example with MongoDB + Redis config
- All TypeScript checks pass (0 errors in src/)

Stage Summary:
- Project fully converted from SQLite/Prisma to MongoDB (Mongoose) + Redis (ioredis)
- Stripe API properly integrated with PaymentIntents
- Ready for GitHub with correct tech stack matching resume (Next.js, React, Node.js, MongoDB, Redis, Stripe)
- INR pricing maintained throughout
- Professional README.md with Docker Compose deployment guide
