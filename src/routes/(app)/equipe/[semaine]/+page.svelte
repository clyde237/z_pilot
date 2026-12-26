<script lang="ts">
	import ProgressRing from '#lib/components/ui/ProgressRing.svelte';
	import WeekHeader from '#lib/components/ui/WeekHeader.svelte';
	import { resolve } from '$app/paths';
	import AlertTriangle from '@lucide/svelte/icons/alert-triangle';
	import CheckCircle2 from '@lucide/svelte/icons/check-circle-2';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import ChevronUp from '@lucide/svelte/icons/chevron-up';
	import Circle from '@lucide/svelte/icons/circle';
	import Download from '@lucide/svelte/icons/download';
	import FileText from '@lucide/svelte/icons/file-text';
	import Target from '@lucide/svelte/icons/target';
	import { ISO_DAY_NAMES, TASK_WEIGHT_LABELS } from '#lib/domain/tasks.js';
	import { formatWeekLabel, initialsOf } from '#lib/format.js';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const weekLabel = $derived(formatWeekLabel(data.weekStart));
	const inactiveCount = $derived(data.overview.members.filter((m) => m.hasNoRecentActivity).length);

	let expandedMemberIds = $state<Record<string, boolean>>({});

	function toggleExpand(id: string) {
		expandedMemberIds[id] = !expandedMemberIds[id];
	}
</script>

<svelte:head>
	<title>Tableau de bord équipe · {weekLabel} · Z_Pilot</title>
</svelte:head>

<div class="space-y-6">
	<WeekHeader title="Tableau de bord" route="/(app)/equipe" period={data} />

	<dl class="card grid grid-cols-2 overflow-hidden sm:grid-cols-4 sm:divide-x sm:divide-line">
		<div class="metric">
			<dt>Progression moyenne</dt>
			<dd class="flex w-full items-center justify-between text-accent-ink">
				{data.overview.teamAverageProgressPct === null
					? '—'
					: data.overview.teamAverageProgressPct + ' %'}
				<span class="hidden size-10 xl:block [&>svg]:size-10" aria-hidden="true">
					<ProgressRing value={data.overview.teamAverageProgressPct} /></span
				>
			</dd>
		</div>
		<div class="metric">
			<dt><CheckCircle2 class="size-4 text-success" />Tâches réalisées</dt>
			<dd>{data.overview.totalDoneTasks} <small>/ {data.overview.totalTasks}</small></dd>
		</div>
		<div class="metric">
			<dt><FileText class="size-4 text-accent" />Rapports publiés</dt>
			<dd>{data.overview.publishedCount} <small>/ {data.overview.totalMembers}</small></dd>
		</div>
		<div class="metric">
			<dt><AlertTriangle class="size-4 text-warning" />Sans activité récente</dt>
			<dd>{inactiveCount}</dd>
		</div>
	</dl>
	<div class="flex flex-wrap items-center justify-between gap-3 pt-2">
		<h2 class="text-lg font-semibold">
			Collaborateurs <span class="ml-1 text-sm text-ink-muted">{data.overview.totalMembers}</span>
		</h2>
		<div class="flex flex-wrap gap-2">
			<a
				href={resolve('/(app)/rapports/hebdo/[semaine]', { semaine: data.weekStart })}
				class="btn btn-secondary"><FileText class="size-4" />Rapports</a
			>
			<a
				href={resolve('/(app)/equipe/objectifs/[semaine]', { semaine: data.weekStart })}
				class="btn btn-primary"><Target class="size-4" />Gérer les objectifs</a
			>
		</div>
	</div>
	<!-- Team Members List (EF-DAS-01, EF-DAS-02) -->
	<div class="card divide-y divide-line overflow-hidden">
		{#each data.overview.members as item (item.member.id)}
			{@const isExpanded = expandedMemberIds[item.member.id] ?? false}
			<div class="px-5 py-4 transition hover:bg-surface-muted/40">
				<!-- Member Header Row -->
				<div class="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
					<div class="flex min-w-0 items-center gap-3 xl:w-1/3">
						<span class="avatar">
							{initialsOf(item.member.fullName)}
						</span>
						<div class="min-w-0">
							<div class="flex items-center gap-2">
								<p class="truncate font-semibold text-ink">{item.member.fullName}</p>
								{#if item.member.isChef}
									<span class="badge text-[10px]">Chef</span>
								{/if}
								{#if item.hasNoRecentActivity}
									<span
										class="inline-flex items-center gap-1 rounded-full bg-warning-soft px-2 py-0.5 text-[10px] font-medium text-warning"
									>
										<AlertTriangle class="size-3" aria-hidden="true" />
										Inactif
									</span>
								{/if}
							</div>
							<p class="text-xs text-ink-muted">@{item.member.username}</p>
						</div>
					</div>

					<!-- Progress Bar -->
					<div class="xl:w-1/4">
						<div class="mb-1 flex items-center justify-between text-xs">
							<span class="text-ink-muted">
								{item.doneTasksCount} / {item.tasksCount} tâches
							</span>
							<span class="font-bold text-ink">
								{item.progression.progressPct !== null
									? `${item.progression.progressPct} %`
									: 'Sans tâche'}
							</span>
						</div>
						<div class="h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
							<div
								class="h-full bg-accent transition-all duration-300"
								style="width: {item.progression.progressPct ?? 0}%"
							></div>
						</div>
					</div>

					<!-- Report Status Badge -->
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

					<!-- Action Controls -->
					<div class="flex items-center gap-2 sm:justify-end">
						{#if item.report?.status === 'published'}
							<a
								href={resolve('/api/export/hebdo/[id]', { id: item.report.id })}
								download
								class="btn btn-secondary inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-accent-ink"
								title="Télécharger le rapport Word (.docx)"
							>
								<Download class="size-3.5" aria-hidden="true" />
								<span class="hidden sm:inline">Word</span>
							</a>
						{/if}

						<a
							href={resolve('/(app)/rapports/hebdo/[semaine]/[memberId]', {
								semaine: data.weekStart,
								memberId: item.member.id
							})}
							class="btn btn-secondary px-2.5 py-1.5 text-xs"
						>
							{item.report?.status === 'published' ? 'Voir rapport' : 'Gérer rapport'}
						</a>

						<button
							type="button"
							onclick={() => toggleExpand(item.member.id)}
							class="btn btn-ghost inline-flex items-center gap-1 px-2 py-1.5 text-xs"
							aria-expanded={isExpanded}
						>
							{#if isExpanded}
								<ChevronUp class="size-4" aria-hidden="true" />
							{:else}
								<ChevronDown class="size-4" aria-hidden="true" />
							{/if}
						</button>
					</div>
				</div>

				<!-- Collapsible Member Detail (EF-DAS-02) -->
				{#if isExpanded}
					<div class="mt-5 space-y-4 border-t border-line pt-4">
						<!-- Difficulties Section -->
						{#if item.difficulties}
							<div class="rounded-lg border border-warning/20 bg-warning-soft/20 p-3 text-xs">
								<p class="mb-1 font-semibold text-warning">
									Difficultés signalées par le collaborateur :
								</p>
								<p class="text-ink">{item.difficulties}</p>
							</div>
						{/if}

						<!-- Tasks List -->
						<div>
							<h3 class="mb-2 text-xs font-semibold tracking-wider text-ink-muted uppercase">
								Objectifs de la semaine ({item.tasks.length})
							</h3>

							{#if item.tasks.length === 0}
								<p class="text-xs text-ink-muted italic">
									Aucun objectif défini pour cette semaine.
								</p>
							{:else}
								<div class="divide-y divide-line rounded-lg border border-line bg-surface">
									{#each item.tasks as task (task.id)}
										<div class="flex items-start gap-3 p-3 text-xs">
											{#if task.isDone}
												<CheckCircle2
													class="mt-0.5 size-4 shrink-0 text-success"
													aria-hidden="true"
												/>
											{:else}
												<Circle class="mt-0.5 size-4 shrink-0 text-ink-muted" aria-hidden="true" />
											{/if}
											<div class="min-w-0 flex-1">
												<div class="flex flex-wrap items-center gap-2">
													<span
														class="font-medium {task.isDone
															? 'text-ink-muted line-through'
															: 'text-ink'}"
													>
														{task.title}
													</span>
													{#if task.targetValue != null && task.targetValue > 0}
														<span class="badge text-[10px]">
															{task.achievedValue ?? 0} / {task.targetValue}
															{task.unit ?? ''}
														</span>
													{/if}
													<span class="text-[10px] text-ink-muted">
														{TASK_WEIGHT_LABELS[task.weight]?.shortLabel ?? `Poids ${task.weight}`}
													</span>
													{#if task.plannedDay}
														<span class="text-[10px] text-ink-muted">
															· Prévu {ISO_DAY_NAMES[task.plannedDay]}
														</span>
													{/if}
												</div>

												{#if task.description}
													<p class="mt-0.5 text-ink-muted">{task.description}</p>
												{/if}

												{#if task.note}
													<p class="mt-1 rounded bg-surface-muted/30 p-1.5 text-ink italic">
														Note : {task.note}
													</p>
												{/if}
											</div>
										</div>
									{/each}
								</div>
							{/if}
						</div>
					</div>
				{/if}
			</div>
		{/each}
	</div>
</div>
