# UMF - Ulvila Movie Festival App

## Project Overview

A monorepo for a private movie festival web application. Users submit their own films to the festival and can rate other films during the event.

**Domain**: Users bring movies to a private festival, attend to watch them, and leave ratings on watched films.

**Status**: Auth and user management are implemented. Movie and rating features are NOT yet in the schema or codebase — they need to be built.

## Tech Stack

| Layer       | Technology                                      |
|-------------|-------------------------------------------------|
| Frontend    | React 19, Vite 8, React Router 7, Chakra UI v3  |
| Backend     | Express 5, TypeScript, better-sqlite3           |
| Database    | SQLite (Kysely ORM)                             |
| Validation  | Zod v4 (shared/auth uses `zod/v4` import path)  |
| Auth        | JWT access + refresh tokens                     |
| API Client  | ky                                              |
| Package Mgr | pnpm 11.3.0, Node 24.15.0                       |

## Monorepo Structure

```
umf/
├── shared/          @umf/shared    — Zod schemas, shared TypeScript types
├── api/             @umf/api       — Express API + SQLite database
├── ui/              ui              — React frontend (Vite)
└── pnpm-workspace.yaml
```

### Shared (`shared/`)

Zod schemas and types exported to both frontend and backend.

| File | Purpose |
|------|---------|
| `src/index.ts` | Main exports: `ApiResponse`, `ApiSuccessResponse`, `ApiErrorResponse`, `PaginationParams` |
| `src/response.schema.ts` | Zod schemas for success/error response shapes |
| `src/error.schema.ts` | Zod schemas for error and validation error shapes |
| `src/auth/` | Login/refresh request & response schemas (`LoginRequest`, `LoginResponse`, `UserDetails`, `RefreshRequest`) |
| `src/users/` | User CRUD schemas (`UserCreateInput`, `UserUpdateInput`, `UserGetOutput`, `UserGetListOutput`) |
| `src/users/user.types.ts` | `Role` enum (`USER`, `ADMIN`), `User`, `UserAuth` interfaces |

**Important**: `shared/src/auth/login.schema.ts` imports `zod/v4` (Zod v4). The other files import plain `zod`. Be consistent with the Zod version per module.

### API (`api/`)

Express 5 + Kysely + SQLite. TypeScript compiled to `dist/`.

| File | Purpose |
|------|---------|
| `src/server.ts` | Entry point, starts the Express server |
| `src/app.ts` | Express app config: CORS, JSON parsing, logging middleware, route registration, 404 handler, error handler |
| `src/config.ts` | Config from env vars: port, JWT secret/expire times, database path |

**Routes**:
| Route | Auth | Description |
|-------|------|-------------|
| `POST /api/auth/login` | None | Login with username/password, returns access + refresh tokens |
| `POST /api/auth/refresh` | Refresh token | Refresh access token using a valid refresh token |
| `GET /api/auth/me` | Access token | Get current user details |
| `GET /api/users` | ADMIN role | List all users (realname, username) |
| `GET /api/health` | None | Health check |
| `GET /health` | None | Alternative health check at root |

**Middleware**:
| File | Purpose |
|------|---------|
| `src/middleware/authenticate.ts` | JWT access token verification, attaches `req.user` |
| `src/middleware/requireRole.ts` | Role-based access control (uses `Role` enum from shared) |
| `src/middleware/error.middleware.ts` | Global error handler middleware |

**Database** (Kysely, SQLite):
| Table | Columns |
|-------|---------|
| `users` | `id` (auto), `realname`, `username`, `password_hash`, `password_salt`, `sign_in_token`, `role` |
| `refresh_tokens` | `id` (auto), `user_id`, `refresh_token`, `expires_at` |

**Database types** are generated from the schema in `src/db/types.ts` — this defines the `Database` interface used by Kysely throughout the codebase.

**Utils**:
- `src/utils/jwt.ts` — JWT access token generation + refresh token generation
- `src/utils/password.ts` — Password hashing/verification
- `src/utils/logger.ts` — Winston logger instance

**Scripts**:
- `db:migrate` — Run Kysely migrations
- `db:bootstrap` — Seed initial data (admin user)

### UI (`ui/`)

React 19 + Vite + Chakra UI v3 + React Router 7.

| Path | Purpose |
|------|---------|
| `src/main.tsx` | App entry point |
| `src/app/App.tsx` | Router: `LoginRoute` redirects to `/dashboard` if authenticated; renders `/login` and private routes |
| `src/app/privateRoutes.tsx` | `PrivateRoute` function component (auth guard) + `buildPrivateRoute()` helper that wraps with `PrivateRoute` → `MainLayout` |
| `src/app/MainLayout.tsx` | Full responsive layout: sticky `Navbar` (top), collapsible `SideNav` (left, desktop), `MobileMenu` (slide-in, mobile), scrollable content area |
| `src/app/theme.ts` | Custom Chakra UI v3 theme via `createSystem`/`mergeConfigs` + `defaultConfig` |
| `src/components/Navbar.tsx` | Top nav: hamburger (mobile), brand "UMF" logo, user profile dropdown menu (avatar + username + sign out) |
| `src/components/SideNav.tsx` | Collapsible sidebar nav: icon + label items, active state, coming-soon badges, inline SVG icons, user footer |
| `src/components/MobileMenu.tsx` | Slide-in mobile menu with overlay, nav items, ESC-to-close |
| `src/features/auth/` | Auth feature: provider, login page, API calls, token storage, `useAuth` hook |
| `src/api/client.ts` | `ky` instance with JWT auth, `ensureFreshToken()` deduplication, `performRefresh()` for token refresh, `retryRefreshToken()` after-response hook |
| `src/features/auth/storage.ts` | localStorage helpers for access/refresh tokens |

**Auth flow (frontend)**:
1. User logs in via `POST /api/auth/login`
2. Tokens stored in localStorage (`umf_app_access_token`, `umf_app_refresh_token`)
3. `ky` `beforeRequest` hook auto-attaches access token to requests
4. On 401: `retryRefreshToken()` calls `ensureFreshToken()` (with promise deduplication), retries the original request once
5. If retry also 401 (or refresh fails): tokens removed, user redirected to `/login`

**Theme**: Custom Chakra UI v3 theme (`src/app/theme.ts`) using `createSystem` + `mergeConfigs(defaultConfig, customConfig)`.

| Token Category | Palette | Key Colors |
|----------------|---------|------------|
| `umf` (50–950) | Purple primary | 500: `#8c52ff` (primary) |
| `warm` (50–950) | Warm neutrals | 50: `#fbfaf9` (bg), 500: `#6b6375` (text), 950: `#08060d` (heading) |
| `ui.*` | Semantic tokens | `ui-bg`, `ui-accent`, `ui-border`, `ui-sidebar-bg`, `ui-navbar-bg`, `ui-overlay` |

**Layout structure**:
```
MainLayout
├── Navbar (sticky top, h=60px)
└── Flex (flex=1)
    ├── SideNav (desktop only, collapsible 60px↔220px, sticky)
    └── Content (flex=1, overflow:auto)
```

**Nav items** (SideNav + MobileMenu):
| Item | Coming Soon | Badge |
|------|-------------|-------|
| Dashboard | No | — |
| User Management | Yes | New |
| Analytics | Yes | Soon |
| Settings | Yes | — |
| Reports | Yes | Soon |
| Integrations | Yes | Soon |

## Development

```bash
# Prerequisites: nvm, Node 24.15.0, pnpm
corepack enable
pnpm install

# Start dev servers (shared + api + ui in parallel)
pnpm run dev

# Bootstrap database (run from api/)
cd api && pnpm run db:migrate && pnpm run db:bootstrap

# Build
pnpm run build
```

The dev script builds `shared/` first (TypeScript), then runs all packages in parallel.

## Key Conventions

- **All new schemas go in `shared/`** — both backend and frontend import from `@umf/shared`
- **Backend validation** uses `express-zod-safe` middleware (`validate({ body: schema })`)
- **Kysely queries** use the `Database` interface from `src/db/types.ts` — never hardcode string table/column names in queries
- **Role-based auth**: `Role.ADMIN` and `Role.USER` defined in `@umf/shared/users`
- **Error responses** use the format: `{ errors: [{ path: [], message: "..." }] }` (from express-zod-safe)
- **Success responses** use: `{ success: true, data: ... }` pattern
- **No movies or ratings exist yet** — these are the core domain features to be built. Consider entities: `movies`, `ratings` (or `votes`/`scores`)
- **Chakra UI v3** uses the new component API: `<Card.Root>`, `<Card.Header>`, `<Field.Root>`, etc. (not v2's `<Card>`, `<Field>`)
- **TypeScript** uses project references (`tsconfig.json` references `shared` and `api`)

## What Needs to Be Built (Domain Features)

The following domain concepts are NOT yet implemented and will need to be added across all three packages:

1. **Movies** — Users submit films they will bring to the festival
   - Fields likely needed: title, director, year, duration, runtime, description, submittedBy (user_id), status
   - Endpoints: POST /movies (submit), GET /movies (list), GET /movies/:id (details)

2. **Ratings** — Users rate movies they've watched during the festival
   - Fields likely needed: movieId, userId, rating (number/score), timestamp
   - Endpoints: POST /movies/:id/rate, GET /movies/:id/ratings

3. **Festival schedule** — When/where movies are screened
   - Possibly: screenings with time, room, associated movie

4. **Dashboard** — Currently just a `<p>dashboard</p>` placeholder

When implementing these features:
- Add Zod schemas in `shared/` first (they're the contract)
- Add Kysely tables in `shared/src/db/` (or `api/src/db/schema.ts` + `types.ts`)
- Write API routes in `api/src/routes/`, controllers in `api/src/controllers/`
- Add UI pages under `ui/src/features/` or `ui/src/pages/`
