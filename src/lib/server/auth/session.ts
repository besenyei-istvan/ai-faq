import { createHash, randomBytes } from 'node:crypto';
import type { Cookies } from '@sveltejs/kit';
import { db } from '#lib/server/db.js';

export const SESSION_COOKIE = 'session';

const LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;

// Only the hash is stored, so a leaked sessions table cannot be used to log in.
function sessionIdFor(token: string): string {
	return createHash('sha256').update(token).digest('hex');
}

export async function createSession(userId: number) {
	const token = randomBytes(32).toString('base64url');
	const expiresAt = new Date(Date.now() + LIFETIME_MS);
	await db.session.deleteMany({ where: { userId, expiresAt: { lte: new Date() } } });
	await db.session.create({ data: { id: sessionIdFor(token), userId, expiresAt } });
	return { token, expiresAt };
}

export async function validateSession(token: string) {
	const sessionId = sessionIdFor(token);
	const session = await db.session.findUnique({
		where: { id: sessionId },
		select: { expiresAt: true, user: { select: { id: true, email: true, isActive: true } } }
	});
	if (!session) return null;

	const now = Date.now();
	if (session.expiresAt.getTime() <= now || !session.user.isActive) {
		await invalidateSession(sessionId);
		return null;
	}

	// Sliding expiry: extend once less than half of the lifetime remains.
	let { expiresAt } = session;
	const renewed = expiresAt.getTime() - now < LIFETIME_MS / 2;
	if (renewed) {
		expiresAt = new Date(now + LIFETIME_MS);
		await db.session.updateMany({ where: { id: sessionId }, data: { expiresAt } });
	}

	const { id, email } = session.user;
	return { user: { id, email }, sessionId, expiresAt, renewed };
}

export async function invalidateSession(sessionId: string) {
	// deleteMany does not throw if the row is already gone.
	await db.session.deleteMany({ where: { id: sessionId } });
}

export function setSessionCookie(cookies: Cookies, token: string, expiresAt: Date) {
	// `secure` is left at SvelteKit's default: on everywhere except http://localhost.
	cookies.set(SESSION_COOKIE, token, {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		expires: expiresAt
	});
}

export function deleteSessionCookie(cookies: Cookies) {
	cookies.delete(SESSION_COOKIE, { path: '/' });
}
