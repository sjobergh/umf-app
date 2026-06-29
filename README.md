
# 🎞️UMF - Ulvila Movie Festival app


# Dev Dependencies

  - nvm or,
  - Node 24.15.0 and pnpm


# Dev Quick-Start 

## 1. Install dependencies

```bash
nvm install
```

```bash
nvm use
```

```bash
corepack enable pnpm
```

```bash
pnpm install

```

## 2. Run migrations and bootstrap

```bash
cd api/
```

```bash
pnpm run db:migrate
```

```bash
pnpm run db:bootstrap
```
Create .env file
```bash
touch .env
```

## 3. Run in development

In project root

```bash
pnpm run dev

```

# Building from Production

## 1. Fetch code changes

```bash
git pull origin master
```

## 2. Prepare environment

```bash
cp .env.example .env
```
Fill empty fields according to host domain and reverse proxy.

`VITE_API_URL` is embedded into the UI image during build, so set it before building the images.

## 3. Build images

```bash
docker compose --env-file .env -f docker-compose.dev.yml build
```

If building locally and transferring images to server
```bash
docker save umf-api:latest | gzip > umf-api.tar.gz 
docker save umf-ui:latest | gzip > umf-ui.tar.gz 
```
On server:
```bash
docker load < umf-api.tar.gz
docker load < umf-ui.tar.gz
```

## 4. Run
```bash
docker compose --env-file .env -f docker-compose.yml up -d
```

