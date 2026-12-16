// No `$app/*` imports here: prisma/seed.ts uses this module outside SvelteKit.
import { hash, verify } from '@node-rs/argon2';

export const MAX_PASSWORD = 1024;

// The library's default algorithm is Argon2id. Cost parameters follow the OWASP recommendation.
const OPTIONS = { memoryCost: 19456, timeCost: 2, parallelism: 1 };

export function hashPassword(password: string): Promise<string> {
	return hash(password, OPTIONS);
}

export function verifyPassword(passwordHash: string, password: string): Promise<boolean> {
	// A malformed stored hash counts as a failed login rather than a server error.
	return verify(passwordHash, password).catch(() => false);
}
