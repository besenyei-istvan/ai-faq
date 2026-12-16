-- Index articles with both English and Hungarian word rules (title weighted higher than content).
-- A generated column's expression cannot be altered in place, so drop and re-create it.
DROP INDEX "articles_search_idx";

ALTER TABLE "articles" DROP COLUMN "search";

ALTER TABLE "articles"
  ADD COLUMN "search" tsvector
  GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce("title", '')), 'A') ||
    setweight(to_tsvector('hungarian', coalesce("title", '')), 'A') ||
    setweight(to_tsvector('english', coalesce("content", '')), 'B') ||
    setweight(to_tsvector('hungarian', coalesce("content", '')), 'B')
  ) STORED;

CREATE INDEX "articles_search_idx" ON "articles" USING GIN ("search");
