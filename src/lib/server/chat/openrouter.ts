import { OPENROUTER_API_KEY, OPENROUTER_MODEL } from '$app/env/private';

const URL = 'https://openrouter.ai/api/v1/chat/completions';
const TIMEOUT_MS = 45_000;

export interface ToolCall {
	id: string;
	type: 'function';
	function: { name: string; arguments: string };
}

export type Message =
	| { role: 'system' | 'user'; content: string }
	| { role: 'assistant'; content: string | null; tool_calls?: ToolCall[] }
	| { role: 'tool'; tool_call_id: string; content: string };

export class AssistantError extends Error {
	constructor(
		message: string,
		readonly rateLimited = false
	) {
		super(message);
	}
}

export async function complete(messages: Message[], tools: object[], allowTools: boolean) {
	if (!OPENROUTER_API_KEY) throw new AssistantError('OPENROUTER_API_KEY is not set.');

	let status: number;
	let body: {
		error?: { code?: number; message?: string };
		choices?: { message?: { content?: string | null; tool_calls?: ToolCall[] } }[];
	};
	try {
		const response = await fetch(URL, {
			method: 'POST',
			headers: {
				authorization: `Bearer ${OPENROUTER_API_KEY}`,
				'content-type': 'application/json'
			},
			body: JSON.stringify({
				model: OPENROUTER_MODEL,
				messages,
				tools,
				tool_choice: allowTools ? 'auto' : 'none',
				temperature: 0,
				max_tokens: 3000
			}),
			signal: AbortSignal.timeout(TIMEOUT_MS)
		});
		status = response.status;
		body = await response.json();
	} catch (e) {
		throw new AssistantError(`OpenRouter request failed: ${(e as Error).message}`);
	}

	// OpenRouter can also report a provider error in the body of a 200 response.
	const message = body.choices?.[0]?.message;
	if (body.error || !message) {
		const code = body.error?.code ?? status;
		throw new AssistantError(
			`OpenRouter error ${code}: ${body.error?.message ?? 'empty response'}`,
			code === 429
		);
	}
	return message;
}
