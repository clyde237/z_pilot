<script lang="ts">
	import { resolve } from '$app/paths';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import Download from '@lucide/svelte/icons/download';
	import FileText from '@lucide/svelte/icons/file-text';
	import { formatWeekLabel } from '#lib/format.js';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	function formatDate(d: Date | string): string {
		return new Date(d).toLocaleDateString('fr-FR', {
			day: 'numeric',
			month: 'long',
			year: 'numeric'
		});
	}
</script>

<svelte:head>
	<title>Mes rapports · Z_Pilot</title>
</svelte:head>

<div class="space-y-6">
	<div>
		<h1 class="mt-1 text-3xl font-semibold">Mes rapports</h1>
		<p class="mt-1 text-ink-muted">
			Retrouvez vos rapports hebdomadaires validés et leur version Word.
		</p>
	</div>

	{#if data.reports.length === 0}
		<div class="card flex flex-col items-center justify-center p-12 text-center">
			<span
				class="flex size-14 items-center justify-center rounded-full bg-accent-soft text-accent-ink"
			>
				<FileText class="size-7" aria-hidden="true" />
			</span>
			<h2 class="mt-4 text-lg font-semibold">Aucun rapport publié pour l'instant</h2>
			<p class="mt-2 max-w-md text-sm text-ink-muted">
				Vos rapports hebdomadaires apparaîtront ici dès que le chef de département aura validé et
				publié votre activité de la semaine.
			</p>
		</div>
	{:else}
		<ul class="card divide-y divide-line">
			{#each data.reports as report (report.id)}
				<li class="flex flex-wrap items-center gap-4 p-5">
					<span class="avatar rounded-xl"><FileText class="size-5" /></span>
					<div class="min-w-0 flex-1 basis-52">
						<h2 class="font-semibold">{formatWeekLabel(report.weekStart)}</h2>
						<p class="mt-1 text-xs text-ink-muted">
							Version {report.version} · Publié le {formatDate(report.publishedAt)} par {report.publisherName}
						</p>
					</div>
					<span class="text-sm font-semibold text-accent-ink"
						>{report.progressPct === null ? 'Sans objectif' : report.progressPct + ' %'}</span
					>
					<div class="flex flex-wrap items-center gap-2">
						<a
							href={resolve('/api/export/hebdo/[id]', { id: report.id })}
							download
							class="btn btn-secondary text-xs"><Download class="size-4" />Word</a
						>
						<a
							href={resolve('/(app)/mes-rapports/[id]', { id: report.id })}
							class="btn btn-ghost text-xs text-accent-ink"
							>Consulter<ArrowRight class="size-4" /></a
						>
					</div>
				</li>
			{/each}
		</ul>
	{/if}
</div>
