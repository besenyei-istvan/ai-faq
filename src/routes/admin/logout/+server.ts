import { redirect } from '@sveltejs/kit';
import { deleteSessionCookie, invalidateSession } from '#lib/server/auth/session.js';
import type { RequestHandler } from './$types';

// POST only, so a link or image on another page cannot log the admin out.
export const POST: RequestHandler = async ({ locals, cookies }) => {
	if (locals.sessionId) await invalidateSession(locals.sessionId);
	deleteSessionCookie(cookies);
	redirect(303, '/admin/login');
};
