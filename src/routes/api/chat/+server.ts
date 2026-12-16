import { json } from '@sveltejs/kit';
import { answerQuestion } from '#lib/server/chat/agent.js';
import { AssistantError } from '#lib/server/chat/openrouter.js';
import type { RequestHandler } from './$types';

const MAX_QUESTION = 500;
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 10;

// In memory, so per server process. Protects the OpenRouter quota on this public endpoint.
const recent = new Map<string, number[]>();

function isRateLimited(ip: string) {
	const since = Date.now() - WINDOW_MS;
	for (const [key, times] of recent) {
		if (times[times.length - 1] <= since) recent.delete(key);
	}
	const times = (recent.get(ip) ?? []).filter((t) => t > since);
	if (times.length >= MAX_PER_WINDOW) return true;
	recent.set(ip, [...times, Date.now()]);
	return false;
}

const problem = (status: number, error: string) => json({ error }, { status });

export const POST: RequestHandler = async ({ request, getClientAddress }) => {
	// Requiring JSON stops other websites from posting here with a plain HTML form.
	if (!request.headers.get('content-type')?.startsWith('application/json'))
		return problem(415, 'Send the question as JSON.');

	const body = await request.json().catch(() => null);
	const question = typeof body?.question === 'string' ? body.question.trim() : '';
	if (!question) return problem(400, 'Please type a question.');
	if (question.length > MAX_QUESTION)
		return problem(400, `Questions can be at most ${MAX_QUESTION} characters.`);

	if (isRateLimited(getClientAddress()))
		return problem(429, 'Too many questions. Please wait a minute and try again.');

	try {
		return json(await answerQuestion(question));
	} catch (e) {
		if (!(e instanceof AssistantError)) throw e;
		console.error(e.message);
		return e.rateLimited
			? problem(429, 'The assistant is busy right now. Please try again in a little while.')
			: problem(502, 'The assistant is currently unavailable. Please try again later.');
	}
};
