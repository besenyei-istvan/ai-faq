# PROJECT_STATUS.md

_Last updated: 2026-12-03_

## Completed
- SvelteKit 3 skeleton: public page `/`, admin layout and `/admin`.
- PostgreSQL 17 installed locally; database `ai_faq` created.
- Prisma 7 set up (`prisma.config.ts`, `.env`, generated client, `db.ts` singleton).
- Schema redesigned: `User` (+`isActive`), `Session`, `Article` (slug, status enum, category, tags, author), mapped table names.
- Migrations applied: `init`, `article_fts` (generated tsvector + GIN index). Verified a full-text query works through Prisma.
- Admin page: table of articles from the DB (id, title, status, category, tags, preview, updated).
- Admin "Add Article" popup (`#add-article`): title, category, content, status (options from the `ArticleStatus` enum); "Submit Article" inserts via a form action, auto slug, server-side validation. Tested via HTTP against the real DB.
- Project docs: `README.md`, `CLAUDE.md`, this file.
- Admin authentication: Argon2id, DB sessions, `/admin` guard in `hooks.server.ts`, `/admin/login`, logout; new articles get `authorId`.
- Seed script (`prisma/seed.ts`) creating or resetting an admin from env vars.
- Bilingual (English + Hungarian) full-text search (`article_fts_bilingual` migration, `lib/server/search.ts`).
- Chatbot on `/`: OpenRouter agent, `POST /api/chat` with in-memory rate limit.
- Tailwind CSS 4 installed (without Preflight); existing pages not yet converted to utility classes.

## Next tasks
1. Admin article edit / delete / status change.
2. Public article pages, so chatbot sources can be links.
3. Login rate limiting / lockout (required before public deployment).
4. Optional: `ChatLog` table for unanswered questions; pgvector if FTS recall is poor.
5. Choose hosting / replace `adapter-auto`; add tests.

## Known issues / notes
- `/admin/login` has no rate limiting yet.
- Article id 4 ("Jelszóvisszaállítás") has an empty `slug` (created manually via Prisma Studio); give it a real slug.
- `prisma migrate diff` still reports a harmless difference on the generated `search` column default; `migrate dev` may offer a no-op migration — decline it.
- Prisma 8 RC gets installed by an unpinned `npm i prisma`; keep 7.x.
- Search without accents ("jelszo") may miss accented Hungarian words.
- OpenRouter had no free DeepSeek model on 2026-12-03; the free Gemma default is often rate-limited upstream.
- Test articles `test-refund-policy`, `teszt-szallitasi-cim` (PUBLISHED, visible to the chatbot) and `test-draft-warehouse-code` (DRAFT) were intentionally kept.
- Git: nothing committed yet beyond the initial commit (all project files untracked).
- No automated tests yet; verification so far is `npm run check` + manual/HTTP checks.

## Latest session summary
Built the FAQ chatbot (OpenRouter agent over published articles) and bilingual search. See the notes above for test data.
