# syntax=docker/dockerfile:1.7
# Production image for the CGE website (Next.js standalone + Payload + PostgreSQL).
# Build it through docker compose (see docker-compose.yml / DOCKER.md): the build
# needs the database running, because `next build` prerenders pages from it.

FROM node:24-bookworm-slim AS base
ENV NEXT_TELEMETRY_DISABLED=1

# ---- dependencies -------------------------------------------------------------
FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
RUN --mount=type=cache,target=/root/.npm npm ci

# ---- build --------------------------------------------------------------------
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# .env is mounted only for this step (never stored in the image). Its DATABASE_URL
# points at localhost, which inside the build is the build container itself, so it
# is rewritten to reach the database published on the host.
RUN --mount=type=secret,id=dotenv,target=/app/.env,required=true \
    DATABASE_URL="$(grep -E '^DATABASE_URL=' .env | tail -n1 | cut -d= -f2- \
      | sed -E 's#@(localhost|127\.0\.0\.1):#@host.docker.internal:#')" \
    NODE_ENV=production npm run build

# ---- runtime ------------------------------------------------------------------
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN groupadd --system --gid 1001 nodejs && useradd --system --uid 1001 --gid nodejs nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
RUN mkdir -p public/media .next/cache && chown -R nextjs:nodejs public/media .next/cache

USER nextjs
EXPOSE 3000

# Pending Payload migrations run automatically on start (prodMigrations).
CMD ["node", "server.js"]
