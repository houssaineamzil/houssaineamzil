# Høussaine Amzil — portfolio

Next.js, Drizzle (Postgres) and a small custom CMS at `/admin`.

## Setup

```sh
bun install
bun dev        # starts Postgres (docker compose), runs migrations, then Next
bun test       # needs the `houssaineamzil_test` database from docker compose
bun run lint
```

Environment variables go in `.env.local` (`vercel env pull .env.local` fills most of them):

| Variable | Used for |
| --- | --- |
| `DATABASE_URL` | Postgres (local default: port 5433, see `docker-compose.yml`) |
| `ADMIN_PASSWORD`, `SESSION_SECRET` | `/admin` login and session cookie |
| `BLOB2_READ_WRITE_TOKEN` | Vercel Blob store for uploaded images and video |

## Content model

Two separate lists, each with its own table, admin section and public pages:
**works** (`/works`, the home slider and grid) and **experiments** (`/playground`).
Both tables share one set of columns (`src/lib/db/schema.ts`) and one
implementation (`src/services/projects.ts`); `src/lib/collections.ts` holds
their routes and labels.

A work can carry **Strategy**, **Result** and **Impact** sections; when it does,
they replace the description on its page.

## Database

```sh
bun run db:generate   # after editing src/lib/db/schema.ts
bun run db:migrate
```

`next build` runs migrations first (`prebuild`), so every Vercel build migrates
the database it is connected to.

Production and the `v3` preview have separate databases: `DATABASE_URL` has its
own value for Preview (v3) on Vercel. Content edited on one never appears on the
other. Previews of any other branch still use the production database.

## Live content

Pages are built ahead of time, yet follow the database. Triggers raise
`content_version` on every change to the content tables, whether it comes from
the admin or from plain SQL. Open pages ask `/api/content-version` on load, on
focus and every 10 seconds; when the number moved, the site rebuilds its pages
and the open one updates in place. A new content table needs the same trigger
(see migration `0012_content_version.sql`).
