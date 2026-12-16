<script lang="ts">
	import { onMount, tick } from 'svelte';

	interface Entry {
		from: 'user' | 'bot';
		text: string;
		sources?: { id: number; title: string }[];
	}

	// The conversation lives in sessionStorage: it survives navigation and reloads in this tab,
	// and the browser discards it when the tab or window is closed.
	const STORAGE_KEY = 'ai-faq-chat';
	const MAX_ENTRIES = 50;

	function isEntry(value: unknown): value is Entry {
		if (typeof value !== 'object' || value === null) return false;
		const entry = value as Record<string, unknown>;
		return (
			(entry.from === 'user' || entry.from === 'bot') &&
			typeof entry.text === 'string' &&
			(entry.sources === undefined || Array.isArray(entry.sources))
		);
	}

	let entries = $state<Entry[]>([]);
	let restored = $state(false);
	let log: HTMLDivElement;

	onMount(async () => {
		try {
			const saved: unknown = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '[]');
			if (Array.isArray(saved)) entries = saved.filter(isEntry).slice(-MAX_ENTRIES);
		} catch {
			// Unreadable or blocked storage: start with an empty conversation.
		}
		restored = true;
		await tick();
		log.scrollTop = log.scrollHeight;
	});

	// Saving starts only after the stored conversation has been loaded, so it is never overwritten by [].
	$effect(() => {
		if (!restored) return;
		const snapshot = JSON.stringify(entries.slice(-MAX_ENTRIES));
		try {
			sessionStorage.setItem(STORAGE_KEY, snapshot);
		} catch {
			// Storage full or blocked: the chat still works, it just won't be remembered.
		}
	});

	let question = $state('');
	let error = $state('');
	let waiting = $state(false);

	async function ask(event: SubmitEvent) {
		event.preventDefault();
		const text = question.trim();
		if (!text || waiting) return;

		entries.push({ from: 'user', text });
		question = '';
		error = '';
		waiting = true;
		try {
			const response = await fetch('/api/chat', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ question: text })
			});
			const result = await response.json();
			if (!response.ok) throw new Error(result.error);
			entries.push({ from: 'bot', text: result.answer, sources: result.sources });
		} catch (e) {
			error = (e instanceof Error && e.message) || 'Something went wrong. Please try again.';
			question ||= text;
		} finally {
			waiting = false;
		}
	}
</script>

<section aria-labelledby="chat-title" class="card p-6">
	<h2 id="chat-title" class="mb-3 text-lg font-semibold">Ask the FAQ assistant</h2>

	<div
		bind:this={log}
		class="flex max-h-96 min-h-32 flex-col gap-3 overflow-y-auto rounded-lg border border-line p-3"
		role="log"
		aria-live="polite"
	>
		{#each entries as entry, i (i)}
			<div
				class="max-w-[85%] rounded-lg px-3 py-2 {entry.from === 'user'
					? 'self-end bg-sand'
					: 'self-start border border-line bg-surface'}"
			>
				<strong class="text-sm">{entry.from === 'user' ? 'You' : 'Assistant'}</strong>
				<p class="my-1 break-words whitespace-pre-wrap">{entry.text}</p>
				{#if entry.sources?.length}
					<small class="text-muted">Source: {entry.sources.map((s) => s.title).join(', ')}</small>
				{/if}
			</div>
		{:else}
			<p class="text-muted">Each question is answered on its own, using only our FAQ articles.</p>
		{/each}
		{#if waiting}
			<p class="text-muted">Searching the articles…</p>
		{/if}
	</div>

	{#if error}
		<p class="alert-error mt-3" role="alert">{error}</p>
	{/if}

	<form onsubmit={ask} class="mt-3 flex gap-2">
		<input
			bind:value={question}
			class="input flex-1"
			aria-label="Your question"
			placeholder="Type your question"
			maxlength="500"
			autocomplete="off"
			required
		/>
		<button type="submit" disabled={waiting} class="btn-primary tracking-wide">
			Send
			<svg
				class="h-5 w-5"
				stroke="currentColor"
				stroke-width="1.5"
				viewBox="0 0 24 24"
				fill="none"
				xmlns="http://www.w3.org/2000/svg"
				aria-hidden="true"
			>
				<path
					d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5"
					stroke-linejoin="round"
					stroke-linecap="round"
				></path>
			</svg>
		</button>
	</form>
</section>
