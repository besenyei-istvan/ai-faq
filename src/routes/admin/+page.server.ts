import { fail, redirect } from '@sveltejs/kit';
import { db } from '#lib/server/db.js';
import { ArticleStatus } from '#lib/server/generated/prisma/enums.js';
import type { Actions, PageServerLoad } from './$types';

const PREVIEW_LENGTH = 100;
const MAX_TITLE = 255;
const MAX_CATEGORY = 100;

export const load: PageServerLoad = async () => {
	const rows = await db.article.findMany({
		orderBy: { updatedAt: 'desc' },
		select: {
			id: true,
			title: true,
			slug: true,
			status: true,
			category: true,
			tags: true,
			content: true,
			updatedAt: true
		}
	});

	// The full content is kept for the edit popup; the table shows only a short preview.
	const articles = rows.map((row) => ({
		...row,
		preview:
			row.content.length > PREVIEW_LENGTH
				? row.content.slice(0, PREVIEW_LENGTH).trimEnd() + '…'
				: row.content
	}));

	// Status options come straight from the ArticleStatus enum in schema.prisma.
	return { articles, statuses: Object.values(ArticleStatus) };
};

function slugify(title: string): string {
	return (
		title
			.normalize('NFKD')
			.replace(/[̀-ͯ]/g, '')
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/^-+|-+$/g, '')
			.slice(0, 80) || 'article'
	);
}

type Values = {
	id: number | null;
	title: string;
	category: string;
	content: string;
	status: string;
};

/** Reads and validates the article fields shared by the create and update actions. */
function parseArticleForm(form: FormData, id: number | null) {
	const values: Values = {
		id,
		title: String(form.get('title') ?? '').trim(),
		category: String(form.get('category') ?? '').trim(),
		content: String(form.get('content') ?? '').trim(),
		status: String(form.get('status') ?? '')
	};

	let error: string | null = null;
	if (!values.title) error = 'Title is required.';
	else if (values.title.length > MAX_TITLE) error = `Title must be at most ${MAX_TITLE} characters.`;
	else if (values.category.length > MAX_CATEGORY)
		error = `Category must be at most ${MAX_CATEGORY} characters.`;
	else if (!values.content) error = 'Content is required.';
	else if (!(Object.values(ArticleStatus) as string[]).includes(values.status))
		error = 'Invalid status.';

	return { values, error };
}

function parseId(form: FormData): number | null {
	const id = Number(form.get('id'));
	return Number.isInteger(id) && id > 0 ? id : null;
}

const isNotFound = (e: unknown) => (e as { code?: string }).code === 'P2025';

export const actions: Actions = {
	create: async ({ request, locals }) => {
		// hooks.server.ts already guards /admin; checked again as defence in depth.
		if (!locals.user) redirect(303, '/admin/login');

		const { values, error } = parseArticleForm(await request.formData(), null);
		if (error) return fail(400, { error, values });

		// slug is unique: retry with -2, -3, ... on collision.
		const base = slugify(values.title);
		for (let attempt = 1; attempt <= 20; attempt++) {
			const slug = attempt === 1 ? base : `${base}-${attempt}`;
			try {
				await db.article.create({
					data: {
						title: values.title,
						slug,
						content: values.content,
						category: values.category || null,
						status: values.status as ArticleStatus,
						authorId: locals.user.id
					}
				});
				return { success: true };
			} catch (e) {
				if ((e as { code?: string }).code === 'P2002') continue;
				throw e;
			}
		}
		return fail(500, { error: 'Could not generate a unique slug.', values });
	},

	// The slug is not regenerated on edit, so existing links stay valid.
	update: async ({ request, locals }) => {
		if (!locals.user) redirect(303, '/admin/login');

		const formData = await request.formData();
		const id = parseId(formData);
		const { values, error } = parseArticleForm(formData, id);
		if (id === null) return fail(400, { error: 'Invalid article.', values });
		if (error) return fail(400, { error, values });

		try {
			await db.article.update({
				where: { id },
				data: {
					title: values.title,
					content: values.content,
					category: values.category || null,
					status: values.status as ArticleStatus
				}
			});
		} catch (e) {
			if (isNotFound(e)) return fail(404, { error: 'Article not found.', values });
			throw e;
		}
		return { success: true };
	},

	delete: async ({ request, locals }) => {
		if (!locals.user) redirect(303, '/admin/login');

		const id = parseId(await request.formData());
		if (id === null) return fail(400, { deleteError: 'Invalid article.' });

		try {
			await db.article.delete({ where: { id } });
		} catch (e) {
			// Already deleted elsewhere: nothing left to do.
			if (!isNotFound(e)) throw e;
		}
		return { success: true };
	}
};
