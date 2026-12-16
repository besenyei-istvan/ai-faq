import { redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import {
	SESSION_COOKIE,
	deleteSessionCookie,
	setSessionCookie,
	validateSession
} from '#lib/server/auth/session.js';

const LOGIN_ROUTE = '/admin/login';

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.user = null;
	event.locals.sessionId = null;

	const token = event.cookies.get(SESSION_COOKIE);
	if (token) {
		const session = await validateSession(token);
		if (session) {
			event.locals.user = session.user;
			event.locals.sessionId = session.sessionId;
			if (session.renewed) setSessionCookie(event.cookies, token, session.expiresAt);
		} else {
			deleteSessionCookie(event.cookies);
		}
	}

	// Guard the whole admin area here: unlike a layout load, this also covers
	// form actions and +server.ts endpoints. Match on the route id, not the URL.
	const { id } = event.route;
	const isAdmin = id === '/admin' || id?.startsWith('/admin/');
	if (isAdmin && id !== LOGIN_ROUTE && !event.locals.user) {
		redirect(303, LOGIN_ROUTE);
	}

	return resolve(event);
};
