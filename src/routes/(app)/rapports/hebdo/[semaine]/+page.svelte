<script lang="ts">
	import WeekHeader from '#lib/components/ui/WeekHeader.svelte';
	import { resolve } from '$app/paths';
	import CheckCheck from '@lucide/svelte/icons/check-check';
	import Download from '@lucide/svelte/icons/download';
	import Eye from '@lucide/svelte/icons/eye';
	import FileText from '@lucide/svelte/icons/file-text';
	import Alert from '#lib/components/ui/Alert.svelte';
	import { formatWeekLabel, initialsOf } from '#lib/format.js';
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	const weekLabel = $derived(formatWeekLabel(data.weekStart));
	const pendingCount = $derived(data.overview.totalMembers - data.overview.publishedCount);

	let isBatchSubmitting = $state(false);
</script>

<svelte:head>
	<title>Rapports hebdomadaires · {weekLabel} · Z_Pilot</title>
</svelte:head>

<div class="space-y-6">
	<WeekHeader title="Rapports hebdomadaires" route="/(app)/rapports/hebdo" period={data} />

	{#if form?.error}
		<Alert tone="danger">{form.error}</Alert>
	{/if}

	{#if form?.success}
		<Alert tone="success">
			{form.count} rapport(s) hebdomadaire(s) publié(s) avec succès pour l’équipe !
		</Alert>
	{/if}

	<div
		class="card grid grid-cols-2 items-stretch sm:grid-cols-3 xl:grid-cols-4 xl:divide-x xl:divide-line"
	>
		<dl class="metric">
			<dt>Rapports publiés</dt>
			<dd>{data.overview.publishedCount} <small>/ {data.overview.totalMembers}</small></dd>
		</dl>
		<dl class="metric">
			<dt>Progression moyenne</dt>
			<dd class="text-accent-ink">
				{data.overview.teamAverageProgressPct === null
					? '—'
					: data.overview.teamAverageProgressPct + ' %'}
			</dd>
		</dl>
		<dl class="metric">
			<dt>Tâches réalisées</dt>
			<dd>{data.overview.totalDoneTasks} <small>/ {data.overview.totalTasks}</small></dd>
		</dl>
		<div class="flex flex-col justify-center p-3 sm:col-span-3 xl:col-span-1">
			<form
				method="POST"
				action="?/batchPublish"
				onsubmit={() => {
					isBatchSubmitting = true;
				}}
				class="w-full"
			>
				<button
					type="submit"
					disabled={pendingCount === 0 || isBatchSubmitting}
					class="btn btn-primary inline-flex w-full items-center justify-center gap-1.5 text-xs"
				>
					<CheckCheck class="size-3.5" aria-hidden="true" />
					{pendingCount ? 'Tout publier (' + pendingCount + ')' : 'Tout est publié'}
				</button>
			</form>
		</div>
	</div>

	<!-- Members Reports Table -->
	<div class="card overflow-hidden">
		<div class="flex items-center justify-between border-b border-line px-5 py-4">
			<h2 class="text-base font-semibold text-ink">Membres du département</h2>
			<span class="text-xs text-ink-muted">
				{pendingCount} en attente
			</span>
		</div>

		<div class="divide-y divide-line">
			{#each data.overview.members as item (item.member.id)}
				<div
					class="flex flex-col gap-4 p-5 transition hover:bg-surface-muted/20 xl:flex-row xl:items-center xl:justify-between"
				>
					<!-- Member Info -->
					<div class="flex min-w-0 items-center gap-3 xl:w-1/3">
						<span class="avatar">
							{initialsOf(item.member.fullName)}
						</span>
						<div class="min-w-0">
							<div class="flex items-center gap-2">
								<p class="truncate font-medium text-ink">{item.member.fullName}</p>
								{#if item.member.isChef}
									<span class="badge text-[10px]">Chef</span>
								{/if}
							</div>
							<p class="text-xs text-ink-muted">@{item.member.username}</p>
						</div>
					</div>

					<!-- Progress & Tasks -->
					<div class="xl:w-1/4">
						<div class="mb-1 flex items-center justify-between text-xs">
							<span class="text-ink-muted">
								{item.doneTasksCount} / {item.tasksCount} tâches
							</span>
							<span class="font-bold text-ink">
								{item.progression.progressPct !== null ? `${item.progression.progressPct} %` : '—'}
							</span>
						</div>
						<div class="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
							<div
								class="h-full bg-accent transition-all duration-300"
								style="width: {item.progression.progressPct ?? 0}%"
							></div>
						</div>
					</div>

					<!-- Status Badge -->
					<div class="xl:w-1/6">
						{#if item.report?.status === 'published'}
							<span
								class="inline-flex items-center gap-1 rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-medium text-success"
							>
								Publié (v{item.report.version})
							</span>
						{:else if item.report?.status === 'reopened'}
							<span
								class="inline-flex items-center gap-1 rounded-full bg-warning-soft px-2.5 py-0.5 text-xs font-medium text-warning"
							>
								Rouvert (v{item.report.version})
							</span>
						{:else}
							<span
								class="inline-flex items-center gap-1 rounded-full bg-surface-muted px-2.5 py-0.5 text-xs font-medium text-ink-muted"
							>
								Non publié
							</span>
						{/if}
					</div>

					<!-- Actions -->
					<div class="flex items-center gap-2 sm:justify-end">
						{#if item.report?.status === 'published'}
							<a
								href={resolve('/api/export/hebdo/[id]', { id: item.report.id })}
								download
								class="btn btn-secondary inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs"
								title="Télécharger Word (.docx)"
							>
								<Download class="size-3.5" aria-hidden="true" />
								Word
							</a>
							<a
								href={resolve('/(app)/rapports/hebdo/[semaine]/[memberId]', {
									semaine: data.weekStart,
									memberId: item.member.id
								})}
								class="btn btn-secondary inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs"
							>
								<Eye class="size-3.5" aria-hidden="true" />
								Consulter
							</a>
						{:else}
							<a
								href={resolve('/(app)/rapports/hebdo/[semaine]/[memberId]', {
									semaine: data.weekStart,
									memberId: item.member.id
								})}
								class="btn btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
							>
								<FileText class="size-3.5" aria-hidden="true" />
								Rédiger & Publier
							</a>
						{/if}
					</div>
				</div>
			{/each}
		</div>
	</div>
</div>
