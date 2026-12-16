<script lang="ts">
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();
</script>

<svelte:head>
	<meta name="robots" content="noindex" />
	<meta
		name="description"
		content="Administration area of the AI FAQ site: manage FAQ articles and chatbot content."
	/>
</svelte:head>

<SiteHeader label="Administration">
	{#snippet actions()}		
		<!--a href="/" class="btn-secondary px-3 py-1 text-sm">Back to site</a-->
		{#if data.user}
			<form method="POST" action="/admin/logout" class="flex flex-col items-end gap-1 md:flex-row md:items-center md:gap-3">
				<span class="text-sm break-all text-muted">{data.user.email}</span>
				<button type="submit" class="btn-secondary px-3 py-1 text-sm">Log out</button>
			</form>
		{/if}
	{/snippet}
</SiteHeader>

<main class="mx-auto max-w-6xl p-6">
	{@render children()}
</main>
