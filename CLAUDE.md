# CLAUDE.md

## Purpose
FAQ website with an AI chatbot. FAQ articles live in PostgreSQL; the chatbot searches them to answer questions. `User` rows are the admins of the `/admin` site.

## Tech stack
- **SvelteKit 3.x / Svelte 5** (runes mode forced in `vite.config.ts`), TypeScript strict, `adapter-auto` (hosting not chosen yet)
- **Tailwind CSS 4** via `@tailwindcss/vite`; entry `src/app.css`, imported in `src/routes/+layout.svelte`. `app.css` does `@import 'tailwindcss'` (Preflight enabled). Style with utility classes in markup, no scoped `<style>` blocks; shared looks live in `@layer components` in `app.css` (`.btn-primary`, `.btn-secondary`, `.btn-danger`, `.input`, `.alert-error`, `.card`, `.pill`). The warm editorial palette is defined once as `@theme` tokens in `app.css` (`paper`, `surface`, `sand`, `line`, `ink`, `muted`, `accent`, `brand`, `font-serif`, `cards` breakpoint = 950px where the admin table becomes cards); use them instead of raw `gray-*`/`blue-*` utilities. Using `@apply` inside a component `<style>` needs `@reference`. Fonts (Inter, EB Garamond) are self-hosted via `@fontsource/*` imported in `app.css`; the two first-paint files are preloaded in `+layout.svelte`.
- **Node.js** server side (SvelteKit load functions / form actions are the backend)
- **Prisma 7.10** ORM with `@prisma/adapter-pg` + `pg`; generator `prisma-client`
- **PostgreSQL 17** (local, db `ai_faq`)
- Do NOT upgrade to Prisma 8 RC yet: it has a different migration workflow (no `migrate dev`); versions are pinned to 7.x.

## Architecture
- `prisma/schema.prisma` — models `User`, `Session`, `Article`, enum `ArticleStatus` (DRAFT/PUBLISHED/ARCHIVED). Tables mapped to snake plural names (`users`, `sessions`, `articles`).
- Generated client: `src/lib/server/generated/prisma` (gitignore candidate; regenerate with `npx prisma generate`).
- `src/lib/server/db.ts` — single `db` PrismaClient, cached on `globalThis` in dev for HMR. Server-only (`lib/server`).
- `src/env.ts` — env vars declared with `defineEnvVars` (SvelteKit 3). Read them via `$app/env/private`. `$env/static/private` no longer exists in Kit 3.
- `src/routes/admin/+page.server.ts` — loads articles (full `content` for the edit popup plus a 100-char `preview`, and `statuses` from the enum) and the `create` / `update` / `delete` form actions (shared validation in `parseArticleForm`). The slug is NOT regenerated on update.
- `src/routes/admin/+page.svelte` — articles table with Edit/Delete buttons per row; one native `<dialog>` serves both "Add article" and "Edit article" (mode = `editingId`), plus a small delete-confirmation `<dialog>`; both use `use:enhance`. Danger buttons use `.btn-danger`.

## Decisions
- **Search**: Postgres full-text search. `articles.search` is a `GENERATED ALWAYS ... STORED` tsvector (title weight A, content B, both `'english'` and `'hungarian'` configs) with a GIN index, created in a raw SQL migration (`article_fts`). It is declared in the schema as `Unsupported("tsvector")?` plus `@@index([search], type: Gin)` only to avoid drift. Never write to it. Query only through `lib/server/search.ts` (OR of lexemes, prefix match, `ts_rank`, PUBLISHED only).
- pgvector/embeddings only if full-text recall proves poor (not planned now).
- Auth: argon2id passwords (`@node-rs/argon2`, `lib/server/auth/password.ts`), DB sessions (`Session.id` = sha256 of cookie token, 7-day sliding expiry, `lib/server/auth/session.ts`), no public signup (admins created via `npx prisma db seed`).
- `hooks.server.ts` sets `event.locals.user` and guards every route id under `/admin` except `/admin/login`. Put new admin pages and endpoints under `/admin` so they are covered.
- Chatbot: `POST /api/chat` → `lib/server/chat/agent.ts`, an OpenRouter agent (model from `OPENROUTER_MODEL`, default `google/gemma-4-31b-it:free`) with a `search_articles` tool. Rules: no outside knowledge, assumptions or invented info. Unless the model cites articles retrieved in that request, the reply is exactly `NOT_FOUND` ("There's no information about this in the database"). Single question, no conversation memory. UI: `lib/components/ChatBot.svelte` on `/`.
- `Article.slug` is unique; generated from the title server-side with `-2`, `-3`… suffix on collision.
- Only `PUBLISHED` articles may be used by the chatbot.

## Conventions
- Tabs for indentation, single quotes (existing code style).
- Imports of `#lib/...` (package.json `imports`) need a `.js` extension for TypeScript to resolve, e.g. `#lib/server/db.js`.
- Keep DB access in `+page.server.ts` / `+server.ts` / `lib/server`; never import Prisma in client code.
- Form handling: SvelteKit form actions + `use:enhance`; validate on the server and return `fail(400, { error, values })`.
- Run `prisma` CLI from the project root. In a non-TTY shell use `prisma migrate deploy` (`migrate dev` can hang on prompts).
- Hand-written SQL migrations go in `prisma/migrations/<timestamp>_name/migration.sql`.
- After changes run `npm run check` (must be 0 errors).

## Local environment (Windows)
- psql: `C:\Program Files\PostgreSQL\17\bin\psql.exe`, user `postgres`, password `postgres` (dev only), db `ai_faq`.
- `.env` (gitignored) holds `DATABASE_URL`; `.env.example` is committed.
