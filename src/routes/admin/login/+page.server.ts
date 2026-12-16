import { fail, redirect } from '@sveltejs/kit';
import { db } from '#lib/server/db.js';
import { MAX_PASSWORD, hashPassword, verifyPassword } from '#lib/server/auth/password.js';
import { createSession, setSessionCookie } from '#lib/server/auth/session.js';
import type { Actions, PageServerLoad } from './$types';

// Verified against when the email is unknown, so both cases take about as long.
let dummyHash: Promise<string> | undefined;

export const load: PageServerLoad = async ({ locals }) => {
	if (locals.user) redirect(303, '/admin');
};

export const actions: Actions = {
	default: async ({ request, cookies }) => {
		const form = await request.formData();
		const email = String(form.get('email') ?? '')
			.trim()
			.toLowerCase();
		const password = String(form.get('password') ?? '');
		// Never send the password back to the browser.
		const values = { email };

		if (!email || !password)
			return fail(400, { error: 'Email and password are required.', values });

		const invalid = () => fail(400, { error: 'Invalid email or password.', values });
		if (password.length > MAX_PASSWORD) return invalid();

		const user = await db.user.findUnique({
			where: { email },
			select: { id: true, passwordHash: true, isActive: true }
		});
		const passwordHash = user?.passwordHash ?? (await (dummyHash ??= hashPassword('dummy')));
		const matches = await verifyPassword(passwordHash, password);
		if (!user || !matches || !user.isActive) return invalid();

		const { token, expiresAt } = await createSession(user.id);
		setSessionCookie(cookies, token, expiresAt);
		redirect(303, '/admin');
	}
};
