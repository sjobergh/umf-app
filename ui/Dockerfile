# syntax=docker/dockerfile:1

FROM node:24.18.0-bookworm-slim AS build

WORKDIR /app

ARG PNPM_VERSION=11.3.0
RUN npm install -g pnpm@${PNPM_VERSION}

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.json ./
COPY shared/package.json shared/tsconfig.json ./shared/
COPY ui/package.json ui/tsconfig*.json ui/vite.config.ts ./ui/

RUN pnpm install --filter ui... --frozen-lockfile

COPY shared/src ./shared/src
COPY ui/src ./ui/src
COPY ui/public ./ui/public
COPY ui/index.html ./ui/index.html

ARG VITE_API_URL=/api/
ENV VITE_API_URL=${VITE_API_URL}

RUN pnpm --filter @umf/shared build && pnpm --filter ui build

FROM nginx:1.29-alpine AS runtime

COPY ui/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/ui/dist /usr/share/nginx/html

EXPOSE 8080
