<script lang="ts">
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	// Fonts needed for the first paint (hero heading and body text), preloaded so they start downloading early.
	import garamondUrl from '@fontsource/eb-garamond/files/eb-garamond-latin-500-normal.woff2?url';
	import interUrl from '@fontsource/inter/files/inter-latin-400-normal.woff2?url';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<link rel="preload" as="font" type="font/woff2" href={garamondUrl} crossorigin="anonymous" />
	<link rel="preload" as="font" type="font/woff2" href={interUrl} crossorigin="anonymous" />
</svelte:head>

<div class="min-h-screen bg-paper text-ink">
	{@render children()}
</div>
