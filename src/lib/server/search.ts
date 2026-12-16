import { db } from '#lib/server/db.js';

const MAX_CONTENT = 6000;

export interface FoundArticle {
	id: number;
	title: string;
	content: string;
}

/**
 * Full-text search over PUBLISHED articles, in English and Hungarian.
 * Words are combined with OR, because a natural question rarely matches every word.
 */
export function searchArticles(text: string, limit = 5): Promise<FoundArticle[]> {
	// Words that are a stopword in either language are dropped. Lexemes of 4+ characters
	// also match as prefixes, which helps with Hungarian compound words.
	return db.$queryRaw<FoundArticle[]>`
		WITH words AS (
			SELECT DISTINCT w
			FROM regexp_split_to_table(lower(${text}), '[^[:alnum:]]+') AS w
			WHERE w <> ''
		),
		lexemes AS (
			SELECT DISTINCT lex
			FROM words,
				unnest(tsvector_to_array(to_tsvector('english', w) || to_tsvector('hungarian', w))) AS lex
			WHERE length(to_tsvector('english', w)) > 0 AND length(to_tsvector('hungarian', w)) > 0
		),
		query AS (
			SELECT string_agg(
				quote_literal(lex) || CASE WHEN length(lex) >= 4 THEN ':*' ELSE '' END,
				' | '
			)::tsquery AS q
			FROM lexemes
		)
		SELECT a.id, a.title, left(a.content, ${MAX_CONTENT}::int) AS content
		FROM articles a, query
		WHERE a.status = 'PUBLISHED' AND a.search @@ query.q
		ORDER BY ts_rank(a.search, query.q) DESC, a.id
		LIMIT ${limit}::int
	`;
}
