import type { PageServerLoad } from './$types';

// Only a boolean goes to the public page, never the admin's details.
export const load: PageServerLoad = async ({ locals }) => {
	return { loggedIn: locals.user !== null };
};
