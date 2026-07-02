# syntax=docker/dockerfile:1

FROM node:24.18.0-bookworm-slim AS build

WORKDIR /app

#&& apt-get install -y --no-install-recommends python3 make g++ \
RUN apt-get update \
    && rm -rf /var/lib/apt/lists/* \
    && npm install -g pnpm@11.3.0

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.json ./
COPY shared/package.json shared/tsconfig.json ./shared/
COPY api/package.json api/tsconfig.json api/tsconfig.scripts.json ./api/

RUN pnpm install --filter @umf/api... --frozen-lockfile

COPY shared/src ./shared/src
COPY api/src ./api/src
COPY api/scripts ./api/scripts
COPY api/migrations ./api/migrations

RUN pnpm --filter @umf/shared build && pnpm --filter @umf/api build

FROM node:24.18.0-bookworm-slim AS runtime

ENV NODE_ENV=production \
    PORT=3000 \
    UMF_DB_PATH=/app/api/data/sqlite.db

WORKDIR /app

RUN npm config set fetch-retries 5 \
    && npm config set fetch-retry-mintimeout 20000 \
    && npm config set fetch-retry-maxtimeout 120000 \
    && npm install -g pnpm@11.3.0

COPY --from=build /app ./

WORKDIR /app/api

RUN pnpm --silent push:generate-vapid >> .env \
  && pnpm db:migrate \
  && pnpm db:bootstrap

EXPOSE 3000

CMD ["sh", "-c", "pnpm db:migrate && pnpm start"]
