# ============================================
# FineTech Multi-Stage Docker Build
# ============================================

# ---------- Base Stage ----------
FROM node:20-alpine AS base
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app

# Install dependencies for all services
COPY package.json ./
COPY api-gateway/package.json ./api-gateway/
COPY auth-service/package.json ./auth-service/
COPY payment-service/package.json ./payment-service/
COPY user-service/package.json ./user-service/
COPY libs/common/package.json ./libs/common/

# ---------- Development Stage ----------
FROM base AS development
ENV NODE_ENV=development

RUN npm install -g ts-node-dev

# Install all dependencies
COPY package.json ./
COPY api-gateway/package.json ./api-gateway/
COPY auth-service/package.json ./auth-service/
COPY payment-service/package.json ./payment-service/
COPY user-service/package.json ./user-service/
COPY libs/common/package.json ./libs/common/

RUN npm install --legacy-peer-deps
RUN npm install --legacy-peer-deps --workspace=libs/common
RUN npm install --legacy-peer-deps --workspace=api-gateway
RUN npm install --legacy-peer-deps --workspace=auth-service
RUN npm install --legacy-peer-deps --workspace=payment-service
RUN npm install --legacy-peer-deps --workspace=user-service

# Copy source code
COPY tsconfig.json ./
COPY libs/ ./libs/
COPY api-gateway/ ./api-gateway/
COPY auth-service/ ./auth-service/
COPY payment-service/ ./payment-service/
COPY user-service/ ./user-service/

# Generate Prisma clients
RUN cd libs/common && npx prisma generate 2>/dev/null || true
RUN cd auth-service && npx prisma generate || true
RUN cd payment-service && npx prisma generate || true
RUN cd user-service && npx prisma generate || true

ARG SERVICE=api-gateway
WORKDIR /app/${SERVICE}
EXPOSE 3000 3001 3002 3003

CMD ["npx", "nest", "start", "--watch"]

# ---------- Build Stage ----------
FROM base AS builder
ENV NODE_ENV=production

COPY package.json ./
COPY api-gateway/package.json ./api-gateway/
COPY auth-service/package.json ./auth-service/
COPY payment-service/package.json ./payment-service/
COPY user-service/package.json ./user-service/
COPY libs/common/package.json ./libs/common/

RUN npm install --legacy-peer-deps
RUN npm install --legacy-peer-deps --workspace=libs/common
RUN npm install --legacy-peer-deps --workspace=api-gateway
RUN npm install --legacy-peer-deps --workspace=auth-service
RUN npm install --legacy-peer-deps --workspace=payment-service
RUN npm install --legacy-peer-deps --workspace=user-service

COPY tsconfig.json ./
COPY libs/ ./libs/
COPY api-gateway/ ./api-gateway/
COPY auth-service/ ./auth-service/
COPY payment-service/ ./payment-service/
COPY user-service/ ./user-service/

RUN npm run build:common
RUN npm run build:gateway
RUN npm run build:auth
RUN npm run build:payment
RUN npm run build:user

# ---------- Production Stage ----------
FROM node:20-alpine AS production
ENV NODE_ENV=production

RUN apk add --no-cache openssl curl tini

WORKDIR /app

# Copy root package.json
COPY package.json ./

# Copy production dependencies only
COPY api-gateway/package.json ./api-gateway/
COPY auth-service/package.json ./auth-service/
COPY payment-service/package.json ./payment-service/
COPY user-service/package.json ./user-service/
COPY libs/common/package.json ./libs/common/

RUN npm install --legacy-peer-deps --omit=dev
RUN npm install --legacy-peer-deps --omit=dev --workspace=libs/common
RUN npm install --legacy-peer-deps --omit=dev --workspace=api-gateway
RUN npm install --legacy-peer-deps --omit=dev --workspace=auth-service
RUN npm install --legacy-peer-deps --omit=dev --workspace=payment-service
RUN npm install --legacy-peer-deps --omit=dev --workspace=user-service

# Copy built artifacts
COPY --from=builder /app/libs/common/dist ./libs/common/dist
COPY --from=builder /app/libs/common/prisma ./libs/common/prisma
COPY --from=builder /app/api-gateway/dist ./api-gateway/dist
COPY --from=builder /app/api-gateway/prisma ./api-gateway/prisma
COPY --from=builder /app/auth-service/dist ./auth-service/dist
COPY --from=builder /app/auth-service/prisma ./auth-service/prisma
COPY --from=builder /app/payment-service/dist ./payment-service/dist
COPY --from=builder /app/payment-service/prisma ./payment-service/prisma
COPY --from=builder /app/user-service/dist ./user-service/dist
COPY --from=builder /app/user-service/prisma ./user-service/prisma

ARG SERVICE=api-gateway
WORKDIR /app/${SERVICE}

# Generate Prisma client in production
RUN npx prisma generate

EXPOSE 3000 3001 3002 3003

ENTRYPOINT ["tini", "--"]
CMD ["node", "dist/main.js"]
