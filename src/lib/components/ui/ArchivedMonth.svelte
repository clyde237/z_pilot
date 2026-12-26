<script lang="ts">
	// Early demo snapshots stored each member's percentages in week-column order.
	import { z } from 'zod';
	const archiveSchema = z.object({
		kpis: z.object({
			teamAveragePct: z.number().nullable(),
			totalTasksAssigned: z.number(),
			totalTasksCompleted: z.number()
		}),
		weekColumns: z.array(z.object({ weekStart: z.string(), label: z.string() })),
		matrixMembers: z.array(
			z.object({
				memberId: z.string(),
				fullName: z.string(),
				monthlyAveragePct: z.number().nullable(),
				weekProgressions: z.array(
					z.object({ hasReport: z.boolean(), progressPct: z.number().nullable() })
				)
			})
		)
	});
	let {
		report
	}: { report: { snapshot: unknown; introText: string | null; conclusionText: string | null } } =
		$props();
	const archive = $derived(archiveSchema.safeParse(report.snapshot).data);
</script>

<section class="space-y-5 py-6">
	<p class="text-sm text-ink-muted">
		Ce rapport est archivé dans un ancien format. L’export Word est indisponible pour cette version.
	</p>
	<p class="whitespace-pre-wrap">{report.introText}</p>
	{#if archive}
		<dl class="grid grid-cols-2 rounded-xl bg-surface-muted">
			<div class="metric">
				<dt>Progression moyenne</dt>
				<dd>{archive.kpis.teamAveragePct === null ? '—' : archive.kpis.teamAveragePct + ' %'}</dd>
			</div>
			<div class="metric">
				<dt>Tâches réalisées</dt>
				<dd>
					{archive.kpis.totalTasksCompleted} <small>/ {archive.kpis.totalTasksAssigned}</small>
				</dd>
			</div>
		</dl>
		<div class="overflow-x-auto">
			<table class="w-full text-left text-sm tabular-nums">
				<caption class="mb-3 text-left font-semibold">Progression par semaine</caption>
				<thead
					><tr
						><th class="p-3">Membre</th>{#each archive.weekColumns as column (column.weekStart)}<th
								class="p-3">{column.label}</th
							>{/each}<th class="p-3">Moyenne</th></tr
					></thead
				>
				<tbody class="divide-y divide-line">
					{#each archive.matrixMembers as member (member.memberId)}
						<tr
							><td class="p-3">{member.fullName}</td>
							{#each archive.weekColumns as column, i (column.weekStart)}
								{@const week = member.weekProgressions[i]}
								<td class="p-3 whitespace-nowrap"
									>{week?.hasReport && week.progressPct !== null
										? week.progressPct + ' %'
										: '—'}</td
								>
							{/each}
							<td class="p-3 font-semibold"
								>{member.monthlyAveragePct === null ? '—' : member.monthlyAveragePct + ' %'}</td
							></tr
						>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
	<p class="whitespace-pre-wrap">{report.conclusionText}</p>
</section>
