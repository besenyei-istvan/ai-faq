<script lang="ts">
	import type { Snippet } from 'svelte';
	import favicon from '#lib/assets/favicon.svg';

	let { label, actions }: { label?: string; actions?: Snippet } = $props();
</script>

<header class="border-b border-line bg-surface">
	<div class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3">
		<div class="flex items-center gap-4">
			<a href="/" class="flex items-center gap-2 font-semibold tracking-wide">
				<img class="inline-block size-10 rounded-sm" src={favicon} alt="" width="40" height="40" />
				AI FAQ
			</a>
			{#if label}
				<span class="border-l border-line pl-4 text-muted">{label}</span>
			{/if}
		</div>
		{#if actions}
			<div class="flex items-center gap-3">
				{@render actions()}
			</div>
		{/if}
	</div>
</header>
