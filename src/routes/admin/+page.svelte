<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	let dialog: HTMLDialogElement;
	let deleteDialog: HTMLDialogElement;
	let submitting = $state(false);
	let deleting = $state(false);

	// null = "Add article" mode, a number = editing that article.
	let editingId = $state<number | null>(null);
	let deleteTarget = $state<{ id: number; title: string } | null>(null);

	let title = $state('');
	let category = $state('');
	let content = $state('');
	let status = $state('DRAFT');

	const statusClasses: Record<string, string> = {
		PUBLISHED: 'bg-green-100 text-green-800',
		DRAFT: 'bg-yellow-100 text-yellow-800',
		ARCHIVED: 'bg-sand text-muted'
	};

	function openCreate() {
		editingId = null;
		title = category = content = '';
		status = 'DRAFT';
		dialog.showModal();
	}

	function openEdit(article: (typeof data.articles)[number]) {
		editingId = article.id;
		title = article.title;
		category = article.category ?? '';
		content = article.content;
		status = article.status;
		dialog.showModal();
	}

	function openDelete(article: { id: number; title: string }) {
		deleteTarget = { id: article.id, title: article.title };
		deleteDialog.showModal();
	}

	// After a failed create/update, restore what was typed and keep the popup in the same mode.
	$effect(() => {
		if (form?.error && form.values) {
			editingId = form.values.id;
			title = form.values.title;
			category = form.values.category;
			content = form.values.content;
			status = form.values.status;
			if (!dialog.open) dialog.showModal();
		}
	});
</script>

<svelte:head>
	<title>Admin · AI FAQ</title>
</svelte:head>

<h1 class="font-serif text-4xl font-medium">Admin dashboard</h1>
<p class="mt-1 text-muted">Manage FAQ articles and chatbot settings here.</p>

<div class="mt-6 mb-3 flex items-center justify-between">
	<h2 class="text-lg font-semibold">Articles ({data.articles.length})</h2>
	<button id="add-article" type="button" class="btn-primary" onclick={openCreate}>
		Add Article
	</button>
</div>

<dialog
	bind:this={dialog}
	onclose={() => (editingId = null)}
	class="card m-auto w-[min(32rem,90vw)] p-5 shadow-xl backdrop:bg-black/40"
>
	<form
		method="POST"
		action={editingId === null ? '?/create' : '?/update'}
		class="grid gap-4"
		use:enhance={() => {
			submitting = true;
			return async ({ result, update }) => {
				submitting = false;
				if (result.type === 'success') dialog.close();
				await update({ reset: false });
			};
		}}
	>
		<h2 class="text-lg font-semibold">{editingId === null ? 'Add article' : 'Edit article'}</h2>

		{#if form?.error}
			<p class="alert-error" role="alert">{form.error}</p>
		{/if}

		{#if editingId !== null}
			<input type="hidden" name="id" value={editingId} />
		{/if}

		<label class="grid gap-1 font-semibold">
			Title
			<input name="title" class="input" required maxlength="255" bind:value={title} />
		</label>

		<label class="grid gap-1 font-semibold">
			Category
			<input name="category" class="input" maxlength="100" bind:value={category} />
		</label>

		<label class="grid gap-1 font-semibold">
			Content
			<textarea name="content" class="input" required rows="8">{content}</textarea>
		</label>

		<label class="grid gap-1 font-semibold">
			Status
			<select name="status" class="input" bind:value={status}>
				{#each data.statuses as option (option)}
					<option value={option}>{option}</option>
				{/each}
			</select>
		</label>

		<div class="flex justify-end gap-2">
			<button type="button" class="btn-secondary" onclick={() => dialog.close()}>Cancel</button>
			<button type="submit" class="btn-primary" disabled={submitting}>
				{editingId === null ? 'Submit Article' : 'Save Article'}
			</button>
		</div>
	</form>
</dialog>

<dialog
	bind:this={deleteDialog}
	onclose={() => (deleteTarget = null)}
	class="card m-auto w-[min(24rem,90vw)] p-5 shadow-xl backdrop:bg-black/40"
>
	<form
		method="POST"
		action="?/delete"
		class="grid gap-4"
		use:enhance={() => {
			deleting = true;
			return async ({ result, update }) => {
				deleting = false;
				if (result.type === 'success') deleteDialog.close();
				await update({ reset: false });
			};
		}}
	>
		<h2 class="text-lg font-semibold">Delete article?</h2>
		<p class="text-muted">
			"{deleteTarget?.title}" will be permanently deleted. This cannot be undone.
		</p>

		{#if form?.deleteError}
			<p class="alert-error" role="alert">{form.deleteError}</p>
		{/if}

		<input type="hidden" name="id" value={deleteTarget?.id ?? ''} />

		<div class="flex justify-end gap-2">
			<button type="button" class="btn-secondary" onclick={() => deleteDialog.close()}>
				Cancel
			</button>
			<button type="submit" class="btn-danger" disabled={deleting}>Delete</button>
		</div>
	</form>
</dialog>

<div class="card overflow-x-auto">
	<table class="w-full text-left text-sm max-cards:block">
		<thead class="bg-sand text-ink max-cards:hidden">
			<tr>
				<th class="px-3 py-2 font-semibold">ID</th>
				<th class="px-3 py-2 font-semibold">Title</th>
				<th class="px-3 py-2 font-semibold">Status</th>
				<th class="px-3 py-2 font-semibold">Category</th>
				<th class="px-3 py-2 font-semibold">Tags</th>
				<th class="px-3 py-2 font-semibold">Preview</th>
				<th class="px-3 py-2 font-semibold">Updated</th>
				<th class="px-3 py-2 font-semibold">Actions</th>
			</tr>
		</thead>
		<tbody class="divide-y divide-line max-cards:block">
			{#each data.articles as article (article.id)}
				<tr class="align-top hover:bg-paper max-cards:block max-cards:p-4">
					<td class="px-3 py-2 max-cards:hidden">{article.id}</td>
					<td class="px-3 py-2 font-medium max-cards:block max-cards:px-0 max-cards:pt-0 max-cards:text-base max-cards:font-semibold">
						{article.title}
					</td>
					<td class="px-3 py-2 max-cards:flex max-cards:justify-between max-cards:gap-4 max-cards:px-0 max-cards:py-1 max-cards:text-right max-cards:before:text-left max-cards:before:font-semibold max-cards:before:text-muted max-cards:before:content-[attr(data-label)]" data-label="Status">
						<span
							class="rounded-full px-2 py-0.5 text-xs font-semibold {statusClasses[article.status] ??
								'bg-sand'}"
						>
							{article.status}
						</span>
					</td>
					<td class="px-3 py-2 max-cards:flex max-cards:justify-between max-cards:gap-4 max-cards:px-0 max-cards:py-1 max-cards:text-right max-cards:before:text-left max-cards:before:font-semibold max-cards:before:text-muted max-cards:before:content-[attr(data-label)]" data-label="Category">
						{article.category ?? '—'}
					</td>
					<td class="px-3 py-2 max-cards:flex max-cards:justify-between max-cards:gap-4 max-cards:px-0 max-cards:py-1 max-cards:text-right max-cards:before:text-left max-cards:before:font-semibold max-cards:before:text-muted max-cards:before:content-[attr(data-label)]" data-label="Tags">
						{article.tags.join(', ') || '—'}
					</td>
					<td class="px-3 py-2 text-muted max-cards:flex max-cards:justify-between max-cards:gap-4 max-cards:px-0 max-cards:py-1 max-cards:text-right max-cards:before:text-left max-cards:before:font-semibold max-cards:before:text-muted max-cards:before:content-[attr(data-label)]" data-label="Preview">
						{article.preview}
					</td>
					<td class="px-3 py-2 whitespace-nowrap max-cards:flex max-cards:justify-between max-cards:gap-4 max-cards:px-0 max-cards:py-1 max-cards:text-right max-cards:before:text-left max-cards:before:font-semibold max-cards:before:text-muted max-cards:before:content-[attr(data-label)]" data-label="Updated">
						{article.updatedAt.toLocaleString()}
					</td>
					<td class="px-3 py-2 whitespace-nowrap max-cards:block max-cards:px-0 max-cards:pt-3 max-cards:pb-0">
						<div class="flex gap-2 max-cards:w-full">
							<button
								type="button"
								class="btn-secondary px-3 py-1 text-sm max-cards:flex-1 max-cards:py-2"
								aria-label="Edit {article.title}"
								onclick={() => openEdit(article)}
							>
								Edit
							</button>
							<button
								type="button"
								class="btn-danger px-3 py-1 text-sm max-cards:flex-1 max-cards:py-2"
								aria-label="Delete {article.title}"
								onclick={() => openDelete(article)}
							>
								Delete
							</button>
						</div>
					</td>
				</tr>
			{:else}
				<tr class="max-cards:block">
					<td colspan="8" class="px-3 py-6 text-center text-muted max-cards:block">No articles yet.</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>
