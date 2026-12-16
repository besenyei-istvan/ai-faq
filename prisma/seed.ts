// Creates or resets an admin user: set ADMIN_EMAIL and ADMIN_PASSWORD, then `npx prisma db seed`.
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { MAX_PASSWORD, hashPassword } from '../src/lib/server/auth/password';
import { PrismaClient } from '../src/lib/server/generated/prisma/client';

const MIN_PASSWORD = 12;

const email = (process.env.ADMIN_EMAIL ?? '').trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD ?? '';

if (!email.includes('@')) throw new Error('Set ADMIN_EMAIL to a valid email address.');
if (password.length < MIN_PASSWORD || password.length > MAX_PASSWORD)
	throw new Error(`Set ADMIN_PASSWORD (${MIN_PASSWORD} to ${MAX_PASSWORD} characters).`);

const db = new PrismaClient({
	adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL })
});

try {
	const passwordHash = await hashPassword(password);
	const user = await db.user.upsert({
		where: { email },
		create: { email, passwordHash },
		update: { passwordHash, isActive: true }
	});
	// A password reset ends any existing logins.
	await db.session.deleteMany({ where: { userId: user.id } });
	console.log(`Admin user ready: ${user.email}`);
} finally {
	await db.$disconnect();
}
