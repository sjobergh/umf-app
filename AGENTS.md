# UMF - Ulvila Movie Festival App

## Overview

UMF is a private movie festival web app. Users log in, mark their participation in the active event, and submit movies they will bring. Admins manage users and festival events.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, React Router 7, Chakra UI v3 |
| Backend | Express 5, TypeScript, better-sqlite3 |
| Database | SQLite, Kysely |
| Validation | Zod v4, express-zod-safe |
| Auth | JWT access tokens + refresh tokens |
| API Client | ky |
| Package Manager | pnpm 11.3.0, Node 24.15.0 |

## Monorepo Structure

```text
umf/
├── shared/  @umf/shared — Zod schemas and shared TypeScript types
├── api/     @umf/api    — Express API and SQLite database
├── ui/      ui          — React frontend
└── pnpm-workspace.yaml
```

## Implemented Features

- Authentication
  - Login, first login, refresh token flow, current user endpoint.
  - Frontend stores access/refresh tokens in localStorage and refreshes on 401.
- Admin user management
  - Admin-only user listing and management UI/API.
  - `Role.ADMIN` and `Role.USER` are defined in `@umf/shared/users`.
- Events
  - Admin event CRUD.
  - Active event support.
- User participation
  - Users can view/update participation for the active event.
  - Participation data includes attendance, participating days, and food participation.
- Movie submissions
  - Users can submit, list, update, view, and delete movie submissions for an event.
  - Submission data includes title, optional IMDb ID, and optional format.
- Dashboard
  - Dashboard page integrates active event participation and event/movie submission data.
- Raffle
  - Raffle for choosing the next movie for viewing based on user's raffle tickets.
- Ratings
  - Participating users can rate movies that shown during the active event

## Shared Package (`shared/`)

Schemas and types exported to both API and UI.

| Path | Purpose |
|---|---|
| `src/index.ts` | Main shared exports |
| `src/auth/` | Login, first-login, refresh, and auth response schemas |
| `src/users/` | User schemas, `Role`, and user types |
| `src/events/` | Event, event attendant, and movie submission schemas |
| `src/response.schema.ts` | Success/error response schemas |
| `src/error.schema.ts` | Validation/error schemas |

## API Package (`api/`)

Express API with Kysely database access.

| Path | Purpose |
|---|---|
| `src/app.ts` | Express setup, middleware, routes, error handling |
| `src/routes/` | Route definitions |
| `src/controllers/` | Request handlers |
| `src/db/schema.ts` | Table and column constants |
| `src/db/types.ts` | Kysely `Database` interface and table types |
| `src/middleware/authenticate.ts` | JWT access token authentication |
| `src/middleware/requireRole.ts` | Role-based authorization |

### API Routes

| Route | Auth | Description |
|---|---|---|
| `POST /api/auth/login` | Public | Login |
| `POST /api/auth/refresh` | Refresh token | Refresh access token |
| `GET /api/auth/me` | User | Current user |
| `GET /api/users` | Admin | List users |
| `/api/events` | User/Admin | List/detail events; admin CRUD |
| `/api/events/:eventId/movie-submissions` | User | Movie submission CRUD for an event |
| `/api/event-attendants` | Admin | Event attendant CRUD |
| `/api/active-event-participation` | User | Active event participation status/update |
| `GET /api/health`, `GET /health` | Public | Health checks |

### Database Tables

- `users`
- `refresh_tokens`
- `events`
- `event_attendants`
- `movie_submissions`

## UI Package (`ui/`)

React app with private routes wrapped by `MainLayout`.

| Path | Purpose |
|---|---|
| `src/app/App.tsx` | Router setup |
| `src/app/privateRoutes.tsx` | Auth guard and private route definitions |
| `src/app/MainLayout.tsx` | Navbar, side nav, mobile menu, content layout |
| `src/features/auth/` | Login, first login, auth provider, token storage |
| `src/features/admin/` | Admin user management |
| `src/features/events/` | Event management |
| `src/features/dashboard/` | Dashboard, active participation, movie submissions |
| `src/api/client.ts` | ky client with auth and refresh-token retry |

## Development

```bash
corepack enable
pnpm install
pnpm run dev
pnpm run build
```

### Database Safety

- Never delete `api/data/`, `api/data/sqlite.db`, or any other SQLite database files unless the user explicitly asks for it.
- Treat untracked database files as user data, not disposable build/test artifacts.
- Do not run cleanup commands such as `rm -rf api/data` without explicit user confirmation.

Database setup from `api/`:

```bash
pnpm run db:migrate
pnpm run db:bootstrap
```

## Deployment

- Production deployment will run on the production server with Docker.
- API and UI can be deployed separately and can be on different hosts
- A reverse proxy is managed outside of this project.

## Conventions

- Add shared contracts in `shared/` first, then use them in API and UI.
- Backend request validation uses `express-zod-safe` with shared Zod schemas.
- Use table/column constants from `api/src/db/schema.ts` and Kysely types from `api/src/db/types.ts`.
- Success responses use `{ success: true, data: ... }`.
- Error responses use `{ errors: [{ path: [], message: "..." }] }`.
- Chakra UI v3 uses compound components such as `<Card.Root>` and `<Field.Root>`.
- TypeScript uses project references.

## Not Yet Implemented

- Movie ratings overview.
