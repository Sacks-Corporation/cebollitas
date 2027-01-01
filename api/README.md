# Cebollitas Oficial API (NestJS)

NestJS port of the former FastAPI backend. It keeps the same routes, status
codes, `{"detail": ...}` error bodies and response shapes, and reads and writes
the same data (MongoDB, or JSON files when `MONGODB_URI` is unset), so the
frontend did not need any change.

## Commands

```bash
npm install
cp .env.example .env
npm run start:dev      # watch mode on http://localhost:8000 (PORT)
npm run build          # compile to dist/
npm start              # node dist/main (production)
npm test               # Jest unit tests
npm run lint
npm run typecheck
```

## Layout

```
src/
  main.ts, app.module.ts      bootstrap: CORS, JSON body parser, FastAPI-style errors
  config/env.ts               env access + bundled seed data dir
  common/
    auth/                     JWT (HS256, 7 days), guards, @CurrentUser
    crypto/fernet.ts          Fernet, wire compatible with Python's cryptography
    validation/               Pydantic-like zod builders + FastAPI-style 422s
    py-compat.ts              Python round(), isoformat(), Pydantic date/datetime output, sorting
    http-exception.filter.ts  {"detail": ...} for every error
  persistence/                read-all/write-all repositories (JSON / Mongo) + seeding
  core/                       roles, votes, images (Cloudinary), scoring
  modules/<feature>/          controller + service + schemas per feature
data/                         seed JSON (seeds empty Mongo collections; zipped by /api/admin/backup)
scripts/                      offline Python scripts (see below)
```

## Behaviors kept from the FastAPI version

- Validation mirrors Pydantic lax mode (numeric strings → int/float, `5.0` → int,
  no int → str coercion, extra keys ignored) and returns FastAPI's 422 body
  (`type`/`loc`/`msg`/`input`/`ctx`), with path, query and body errors together.
- Auth: missing/non-Bearer header → 403, bad token → 401 "Token inválido.".
  Tokens issued by the old backend stay valid (same secret and format).
- Rounding uses Python's banker's `round()`, and averages use Python 3.12's
  compensated `sum()`. Exception: a monthly event's score is its exact average
  rounded half up (`monthlyEventScore`: 6.48 → 6, 6.5 → 7).
- Stored timestamps use Python's `isoformat()` (`...+00:00`); responses use
  Pydantic's format (`...Z`).
- Votes use Fernet, so votes encrypted by the old backend still decrypt.

## Year scoping (`X-Year`)

List and aggregate GETs (events, trips, matches, cebollitas matches, monthly
events, rankings, `users/me`, `users/events`) are scoped by the `X-Year` request
header: a 4-digit year from 2000 to 2100, defaulting to the current UTC year
(otherwise 422). By-id reads are not scoped, and records of previous years
cannot be edited or deleted.

`monthly_assignments` is grouped by year (`{"2026": {"1": name, ...}}`). The API
also reads the old flat shape as 2026, so migrate existing data in this order:

1. Deploy the API.
2. Dry run: `python scripts/migrate_monthly_assignments_by_year.py --db <database>`
3. Apply: the same command with `--apply` (a backup goes to `data/backups/`).

On Mongo, `--db` must equal `MONGODB_DB`.

## Event organizers and bimesters

Events are saved with `organizerIds` (array). Events stored before it (2025/2026)
keep the legacy `organizerId` and are not migrated; read organizers only through
`organizerIdsOf` (`src/core/organizers.ts`). Responses still include
`organizerId`/`organizer` (the first one), and the payload still accepts
`organizerId`, until the web no longer needs them. Regular gatherings allow a
single organizer.

From 2027 (`FIRST_BIMONTHLY_YEAR`, `src/common/bimester.ts`) the monthly event is
bimonthly (Jan-Feb, Mar-Apr, ...) and organized by the two users assigned to
those months: `GET /api/monthly-events` returns 6 cards, either organizer can
create or edit it, and each gets the full organizer points. `cebollitas_matches`
have their own, unrelated `organizerId`.

## Python scripts (`scripts/`)

Excel loaders, the weekly Google Sheet ↔ Mongo sync (GitHub Actions), and the
Mongo migration/sync helpers. They read `api/data` and `api/.env`, and keep
their own copy of the old repository layer in `scripts/repositories`.

```bash
cd api
pip install -r scripts/requirements.txt
python scripts/sync_allowed_users.py
```

See `scripts/SHEET_SYNC_SETUP.md` for the Sheet sync.

## Deploying on Render

- Root directory: `api`
- Runtime: Node (22+)
- Build command: `npm ci && npm run build`
- Start command: `npm start`
- Health check path: `/health`
- Env vars: same as `.env.example` (Render provides `PORT`).
