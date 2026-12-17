# ai-faq

AI chatbot that answers questions based on FAQ articles and stores this data in a database.

Stack: SvelteKit 3 (Svelte 5) · Tailwind CSS 4 · Node.js · Prisma 7 ORM · PostgreSQL 17.

## Prerequisites
- Node.js (developed on v26) and npm
- PostgreSQL 17 running locally on port 5432

## Setup

1. Install dependencies:
   ```
   npm install
   ```
2. Create the database (example for a local install with user `postgres`):
   ```
   psql -U postgres -h localhost -c "CREATE DATABASE ai_faq;"
   ```
   Or with Docker:
   ```
   docker run -d --name ai-faq-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=ai_faq -p 5432:5432 postgres:17
   ```
3. Configure the environment:
   ```
   cp .env.example .env
   ```
   Edit `DATABASE_URL` in `.env` if your credentials differ.
4. Apply the migrations and generate the Prisma client:
   ```
   npx prisma migrate deploy
   npx prisma generate
   ```

5. Create the first admin: set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (at least 12 characters) in `.env`, then run
   ```
   npx prisma db seed
   ```
   Remove the two variables afterwards. Running the seed again for the same email resets the password and logs that admin out.

6. Enable the chatbot: set `OPENROUTER_API_KEY` in `.env` (create one at https://openrouter.ai/keys). `OPENROUTER_MODEL` is optional and defaults to `google/gemma-4-31b-it:free`; any OpenRouter model with tool calling can be used, for example a paid DeepSeek model. Free models are often rate-limited. Questions and matching article text are sent to OpenRouter and the model provider.

7. Optional: load 20 sample webshop FAQ articles (ordering, shipping, billing, returns, account, contact), all `PUBLISHED`:
   ```
   npx tsx prisma/seed-articles.ts
   ```
   The policies in them are fictional, so replace them with your own. Running it again adds nothing and never overwrites edited articles.

Run all `prisma` commands from the project root (they look for `prisma/schema.prisma` there).

## Run

```
npm run dev       # dev server, http://localhost:5173
npm run build     # production build
npm run preview   # preview the production build
npm run check     # svelte-check / type-check
```

- Public site with the FAQ chatbot: http://localhost:5173/ (answers in Hungarian or English, only from `PUBLISHED` articles). The conversation is kept in the browser tab (`sessionStorage`) until the tab is closed; each question is still answered on its own.
- Admin: http://localhost:5173/admin (article table + "Add Article" popup; requires logging in at `/admin/login`). The table becomes stacked cards below 950px width. The header button on the public page reads "Administration" when you are logged in.

Fonts (Inter, EB Garamond) are self-hosted through `@fontsource`, so there are no external requests. For performance checks (Lighthouse), use `npm run build && npm run preview`, not the dev server.

Admin username: adminAI@AIChatBot.com

Admin password: A1ChB!FqA:26d3V

## Database tools
```
npx prisma studio              # browse/edit data in the browser
npx prisma migrate dev --name <change>   # after editing schema.prisma
```

## Project layout
- `prisma/schema.prisma`, `prisma/migrations/` — data model and migrations
- `prisma/seed.ts` (admin user), `prisma/seed-articles.ts` (sample articles)
- `prisma.config.ts` — Prisma 7 config (datasource URL)
- `src/env.ts` — declared environment variables
- `src/lib/server/db.ts` — Prisma client (server only)
- `src/hooks.server.ts` — session check and `/admin` guard
- `src/lib/server/auth/` — password hashing (Argon2id) and sessions
- `src/lib/server/search.ts`, `src/lib/server/chat/` — article search and chatbot agent (`POST /api/chat`)
- `src/routes/` — pages (`/`, `/admin`)
- `src/lib/components/` — `SiteHeader.svelte` (shared header) and `ChatBot.svelte`
- `src/app.css` — Tailwind entry, theme tokens (colors, fonts, `cards` breakpoint) and shared component classes

See `CLAUDE.md` for architecture and conventions and `PROJECT_STATUS.md` for progress.
