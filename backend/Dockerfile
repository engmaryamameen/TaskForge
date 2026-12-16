# ---- Build stage ----
FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json tsconfig.build.json nest-cli.json ./
COPY src/ ./src/

RUN npm run build

# ---- Production stage ----
FROM node:20-alpine

RUN addgroup -S app && adduser -S app -G app

WORKDIR /app

RUN mkdir -p /app/uploads && chown app:app /app/uploads

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=builder /app/dist ./dist

COPY scripts/migrate-prod.cjs scripts/start-api-prod.sh ./scripts/

USER app

ENV NODE_ENV=production

EXPOSE 3000

# Apply pending DB migrations, then start API (same env as Nest: DB_*, DB_SSL, etc.)
CMD ["sh", "scripts/start-api-prod.sh"]
