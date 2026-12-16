<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();

	let submitting = $state(false);
</script>

<svelte:head>
	<title>Log in · AI FAQ</title>
</svelte:head>

<div class="card mx-auto mt-8 max-w-sm p-6">
	<h1 class="mb-4 text-2xl font-bold">Admin log in</h1>

	<form
		method="POST"
		class="grid gap-4"
		use:enhance={() => {
			submitting = true;
			return async ({ update }) => {
				await update({ reset: false });
				submitting = false;
			};
		}}
	>
		{#if form?.error}
			<p class="alert-error" role="alert">{form.error}</p>
		{/if}

		<label class="grid gap-1 font-semibold">
			Email
			<input
				name="email"
				type="email"
				class="input"
				autocomplete="username"
				required
				value={form?.values?.email ?? ''}
			/>
		</label>

		<label class="grid gap-1 font-semibold">
			Password
			<input
				name="password"
				type="password"
				class="input"
				autocomplete="current-password"
				required
				maxlength="1024"
			/>
		</label>

		<button type="submit" class="btn-primary w-full" disabled={submitting}>Log in</button>
	</form>
</div>
