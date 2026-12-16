<script lang="ts">
	import ChatBot from '#lib/components/ChatBot.svelte';
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>AI FAQ</title>
	<meta
		name="description"
		content="Ask a question and get answers based on our webshop's FAQ articles: ordering, shipping, billing, returns and contact."
	/>
</svelte:head>

<SiteHeader>
	{#snippet actions()}
		<a href="/admin" class="btn-secondary px-3 py-1.5 text-sm">
				{data.loggedIn ? 'Administration' : 'Login'}
			</a>
	{/snippet}
</SiteHeader>

<main class="mx-auto max-w-3xl px-4 py-16">
	<h1 class="text-center font-serif text-5xl font-medium">How can we help?</h1>
	<p class="mt-4 mb-10 text-center text-lg text-muted">
		Ask a question and get answers based on our webshop's FAQ articles.
	</p>
	<ChatBot />
</main>
