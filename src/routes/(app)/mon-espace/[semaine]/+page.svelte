<script lang="ts">
	import ProgressRing from '#lib/components/ui/ProgressRing.svelte';
	import WeekHeader from '#lib/components/ui/WeekHeader.svelte';
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import ListChecks from '@lucide/svelte/icons/list-checks';
	import CircleCheck from '@lucide/svelte/icons/circle-check';
	import CircleDashed from '@lucide/svelte/icons/circle-dashed';
	import MessageSquare from '@lucide/svelte/icons/message-square';
	import Chart from '@lucide/svelte/icons/chart-no-axes-column';
	import Check from '@lucide/svelte/icons/check';
	import Lock from '@lucide/svelte/icons/lock';
	import Unlock from '@lucide/svelte/icons/unlock';
	import X from '@lucide/svelte/icons/x';
	import Alert from '#lib/components/ui/Alert.svelte';
	import { ISO_DAY_NAMES, TASK_WEIGHT_LABELS } from '#lib/domain/tasks.js';
	import { formatWeekLabel } from '#lib/format.js';

	let { data, form } = $props();

	const week = $derived(data.weekData);
	const prog = $derived(week.progression);
	const isLocked = $derived(week.isLocked);

	let savingDifficulties = $state(false);
	let showReopenModal = $state(false);
	let reopenedReason = $state('');
	let isReopening = $state(false);
	let filter = $state('Toutes');
	const tabs = ['Toutes', 'À faire', 'Terminées'];
	const visibleTasks = $derived(
		week.tasks.filter((task) => filter === 'Toutes' || task.isDone === (filter === 'Terminées'))
	);
</script>

<svelte:head>
	<title>{formatWeekLabel(data.weekStart)} · Mon espace · Z_Pilot</title>
</svelte:head>

<WeekHeader title="Mes tâches" route="/(app)/mon-espace" period={data} />

{#if isLocked}
	<div class="mt-6">
		<Alert tone="success">
			<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<div>
					<div class="flex items-center gap-2 font-medium">
						<Lock class="size-4 shrink-0" aria-hidden="true" />
						<span>Cette semaine est clôturée et le rapport hebdomadaire est publié.</span>
					</div>
					<p class="mt-1 text-xs opacity-90">
						Vos tâches, notes et difficultés sont en lecture seule.
						{#if data.publishedReportId}
							<a
								class="font-semibold underline underline-offset-2"
								href={resolve('/(app)/mes-rapports/[id]', { id: data.publishedReportId })}
								>Consulter le rapport</a
							>
						{/if}
					</p>
				</div>
				{#if data.canReopen}
					<button
						type="button"
						class="btn btn-secondary inline-flex items-center gap-1.5 self-start px-3 py-1.5 text-xs font-semibold sm:self-center"
						onclick={() => {
							reopenedReason = '';
							showReopenModal = true;
						}}
					>
						<Unlock class="size-3.5" aria-hidden="true" />
						<span>Rouvrir cette semaine</span>
					</button>
				{/if}
			</div>
		</Alert>
	</div>
{:else if data.reopenedInfo}
	<div class="mt-6">
		<Alert tone="warning">
			<div class="flex items-center gap-2 font-medium">
				<Unlock class="size-4 shrink-0" aria-hidden="true" />
				<span>Cette semaine a été rouverte (version {data.reopenedInfo.version}).</span>
			</div>
			<p class="mt-1 text-xs opacity-90">
				Vos tâches, notes et difficultés sont à nouveau modifiables avant la prochaine clôture.
				{#if data.reopenedInfo.reason}
					<span class="mt-0.5 block font-normal italic">Motif : « {data.reopenedInfo.reason} »</span
					>
				{/if}
			</p>
		</Alert>
	</div>
{/if}

{#if form?.reopened}
	<div class="mt-4">
		<Alert tone="success">
			La semaine a été rouverte avec succès. Vous pouvez désormais modifier vos tâches, notes et
			difficultés.
		</Alert>
	</div>
{/if}

{#if form?.error}
	<div class="mt-4">
		<Alert tone="danger">{form.error}</Alert>
	</div>
{/if}

<section
	class="card mt-6 grid grid-cols-2 items-stretch sm:grid-cols-[1.6fr_1fr_1fr] sm:divide-x sm:divide-line"
	aria-label="Bilan de la semaine"
>
	<div
		class="col-span-2 flex items-center gap-5 border-b border-line p-5 sm:col-span-1 sm:border-b-0"
	>
		<ProgressRing value={prog.progressPct} />
		<div>
			<h2 class="text-sm font-medium text-ink-muted">Progression</h2>
			<p class="my-1 text-3xl font-semibold tracking-tight">
				{prog.progressPct === null ? '—' : prog.progressPct + ' %'}
			</p>
			<p class="text-xs text-ink-muted">
				{prog.progressPct === null
					? 'Aucun objectif défini'
					: 'Poids réalisé : ' +
						prog.achievedWeight.toLocaleString('fr-FR', { maximumFractionDigits: 1 }) +
						' / ' +
						prog.totalWeight}
			</p>
		</div>
	</div>
	<div class="metric justify-center">
		<h2 class="flex items-center gap-2 text-sm font-medium text-ink-muted">
			<CircleCheck class="size-4 text-success" />Terminées
		</h2>
		<p class="text-3xl font-semibold">
			{prog.completedTasksCount}
			<span class="text-base font-normal text-ink-muted">/ {prog.totalTasksCount}</span>
		</p>
	</div>
	<div class="metric justify-center">
		<h2 class="flex items-center gap-2 text-sm font-medium text-ink-muted">
			<CircleDashed class="size-4 text-warning" />À faire
		</h2>
		<p class="text-3xl font-semibold">{prog.totalTasksCount - prog.completedTasksCount}</p>
	</div>
</section>
<div class="mt-8 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_19rem]">
	<section aria-label="Tâches assignées" class="min-w-0">
		<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
			<h2 class="flex items-center gap-2 text-lg font-semibold">
				<ListChecks class="size-5 text-ink-muted" />Tâches assignées
			</h2>
			<div class="inline-flex rounded-xl bg-surface-muted p-1">
				{#each tabs as tab (tab)}
					<button
						class={[
							'min-h-11 rounded-lg px-3 text-xs font-medium',
							filter === tab ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted hover:text-ink'
						]}
						aria-pressed={filter === tab}
						onclick={() => (filter = tab)}>{tab}</button
					>
				{/each}
			</div>
		</div>
		{#if week.tasks.length === 0}
			<div class="card p-8 text-center text-ink-muted">
				<p class="font-medium text-ink">Aucune tâche assignée pour cette semaine.</p>
				<p class="mt-1 text-sm">
					Le chef de département n’a pas encore défini vos objectifs pour cette période.
				</p>
			</div>
		{:else if !visibleTasks.length}
			<p class="card p-8 text-center text-sm text-ink-muted">
				{filter === 'À faire'
					? 'Toutes les tâches sont terminées.'
					: 'Aucune tâche terminée pour le moment.'}
			</p>
		{:else}
			<ul class="card divide-y divide-line">
				{#each visibleTasks as task (task.id)}
					{@const weightInfo = TASK_WEIGHT_LABELS[task.weight] ?? {
						label: `Poids ${task.weight}`,
						shortLabel: `Poids ${task.weight}`
					}}
					{@const isQuantitative = task.targetValue !== null && task.targetValue > 0}
					<li class="px-3 py-4 sm:px-5">
						<!-- Formulaire de cochage & mise à jour (REC-10: mobile first, touch targets >= 44px) -->
						<form method="POST" action="?/updateTask" use:enhance class="space-y-4">
							<input type="hidden" name="taskId" value={task.id} />

							<div class="flex items-start gap-2">
								<!-- Case à cocher pour tâche qualitative -->
								{#if !isQuantitative}
									<label class="flex size-11 shrink-0 cursor-pointer items-center justify-center">
										<input
											type="checkbox"
											name="isDone"
											value="true"
											checked={task.isDone}
											disabled={isLocked}
											onchange={(e) => (e.currentTarget.form as HTMLFormElement)?.requestSubmit()}
											class="checkbox size-5"
										/>
										<span class="sr-only">Marquer « {task.title} » comme réalisée</span>
									</label>
								{:else}
									<!-- Indicateur tâche quantitative -->
									<div
										class={[
											'flex size-11 shrink-0 items-center justify-center rounded-xl text-sm font-semibold',
											task.isDone
												? 'border-success/30 bg-success-soft text-success'
												: 'border-line bg-surface-muted text-ink-muted'
										]}
									>
										{#if task.isDone}
											<Check class="size-5" aria-hidden="true" />
										{:else}
											<Chart class="size-5 text-accent-ink" />
										{/if}
									</div>
								{/if}

								<div class="min-w-0 flex-1 pt-2">
									<div class="flex flex-wrap items-center gap-2">
										<p
											class={[
												'text-[15px] font-semibold',
												task.isDone && 'text-ink-muted line-through decoration-line'
											]}
										>
											{task.title}
										</p>

										<div class="flex flex-wrap items-center gap-1.5 text-xs">
											<span
												class="rounded-full bg-surface-muted px-2.5 py-0.5 font-medium text-ink-muted"
											>
												{weightInfo.label} · {weightInfo.shortLabel}
											</span>

											{#if task.plannedDay}
												<span
													class="rounded-full bg-surface-muted px-2.5 py-0.5 font-medium text-ink-muted"
												>
													{ISO_DAY_NAMES[task.plannedDay] ?? `Jour ${task.plannedDay}`}
												</span>
											{/if}
										</div>
									</div>

									{#if task.description}
										<p class="mt-1 text-sm text-ink-muted">{task.description}</p>
									{/if}

									<!-- Tâche quantitative : champ de saisie de la valeur réalisée -->
									{#if isQuantitative}
										<div class="mt-4 flex flex-wrap items-center gap-3">
											<label class="text-sm font-medium" for="achieved-{task.id}">
												Réalisé :
											</label>
											<div class="flex flex-wrap items-center gap-2">
												<input
													id="achieved-{task.id}"
													name="achievedValue"
													type="number"
													step="any"
													min="0"
													value={task.achievedValue ?? 0}
													disabled={isLocked}
													onblur={(e) => (e.currentTarget.form as HTMLFormElement)?.requestSubmit()}
													class="input h-10 w-24 text-center tabular-nums"
												/>
												<span class="text-sm text-ink-muted">
													/ {task.targetValue}
													{task.unit}
												</span>
											</div>
											<button
												type="submit"
												class="btn btn-secondary h-10 px-3 text-xs"
												disabled={isLocked}
											>
												Mettre à jour
											</button>
										</div>
									{/if}

									<details class="mt-2">
										<summary
											class="flex min-h-11 items-center gap-2 text-[13px] text-ink-muted hover:text-accent-ink"
										>
											<MessageSquare class="size-4 shrink-0" />{task.note ||
												(isLocked ? 'Aucune note' : 'Ajouter une note')}
										</summary>
										<div class="mt-1 flex flex-col gap-2 sm:flex-row sm:items-center">
											<input
												type="text"
												name="note"
												aria-label="Note pour {task.title}"
												value={task.note ?? ''}
												disabled={isLocked}
												placeholder="Ajouter une note ou préciser le résultat..."
												onblur={(e) => {
													if (e.currentTarget.value !== (task.note ?? '')) {
														(e.currentTarget.form as HTMLFormElement)?.requestSubmit();
													}
												}}
												class="input h-10 flex-1 text-sm placeholder:text-ink-muted/60"
											/>
											<button
												type="submit"
												class="btn btn-secondary h-10 px-3 text-xs whitespace-nowrap"
												disabled={isLocked}
											>
												Enregistrer
											</button>
										</div>
									</details>
								</div>
							</div>
						</form>
					</li>
				{/each}
			</ul>
		{/if}
	</section>

	<!-- Difficultés rencontrées (EF-MEM-04) -->
	<section class="card p-5" aria-labelledby="difficulties-heading">
		<h2 id="difficulties-heading" class="text-lg font-semibold">Difficultés rencontrées</h2>
		<p class="mt-1 text-sm text-ink-muted">
			Ces informations figureront dans le rapport hebdomadaire.
		</p>

		<form
			method="POST"
			action="?/saveDifficulties"
			use:enhance={() => {
				savingDifficulties = true;
				return async ({ update }) => {
					await update();
					savingDifficulties = false;
				};
			}}
			class="mt-4 space-y-4"
		>
			<textarea
				name="difficulties"
				aria-labelledby="difficulties-heading"
				rows="6"
				disabled={isLocked}
				value={data.weekData.difficulties}
				placeholder="Décrivez vos difficultés…"
				class="input block w-full resize-y text-sm"></textarea>

			{#if !isLocked}
				<div class="flex flex-wrap items-center justify-between gap-2">
					{#if form?.savedDifficulties}
						<span class="text-xs font-medium text-success">
							✓ Difficultés enregistrées avec succès
						</span>
					{:else}
						<span></span>
					{/if}
					<button class="btn btn-secondary w-full" disabled={savingDifficulties}>
						{savingDifficulties ? 'Enregistrement…' : 'Enregistrer'}
					</button>
				</div>
			{/if}
		</form>
	</section>
</div>
{#if showReopenModal}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
		role="dialog"
		aria-modal="true"
		aria-labelledby="reopen-modal-title"
	>
		<div class="card w-full max-w-lg p-6 shadow-xl sm:p-8">
			<div class="flex items-start justify-between gap-4">
				<div class="flex items-center gap-3">
					<div
						class="flex size-10 shrink-0 items-center justify-center rounded-full bg-warning-soft text-warning"
					>
						<Unlock class="size-5" aria-hidden="true" />
					</div>
					<div>
						<h3 id="reopen-modal-title" class="text-lg font-semibold text-ink">
							Rouvrir la semaine clôturée
						</h3>
						<p class="text-xs text-ink-muted">
							Action réservée ({data.userRoleLabel})
						</p>
					</div>
				</div>
				<button
					type="button"
					class="rounded-lg p-1 text-ink-muted hover:bg-surface-muted hover:text-ink"
					onclick={() => (showReopenModal = false)}
					aria-label="Fermer"
				>
					<X class="size-5" aria-hidden="true" />
				</button>
			</div>

			<p class="mt-4 text-sm leading-relaxed text-ink-muted">
				En rouvrant cette semaine, le rapport hebdomadaire repassera au statut
				<span class="font-medium text-ink">« rouvert »</span>. Vos tâches, notes et difficultés
				seront de nouveau modifiables jusqu'à la prochaine publication.
			</p>

			<form
				method="POST"
				action="?/reopenWeek"
				use:enhance={() => {
					isReopening = true;
					return async ({ update }) => {
						isReopening = false;
						showReopenModal = false;
						await update();
					};
				}}
				class="mt-5 space-y-4"
			>
				<div>
					<label for="reopenedReason" class="label text-xs font-semibold">
						Motif de la réouverture <span class="text-danger">*</span>
					</label>
					<textarea
						id="reopenedReason"
						name="reopenedReason"
						rows="3"
						required
						minlength="3"
						maxlength="500"
						bind:value={reopenedReason}
						placeholder="Ex. : Erreur de saisie, ajout d'une tâche omise, mise à jour des valeurs..."
						class="textarea mt-1 w-full text-sm"></textarea>
					<p class="mt-1 text-xs text-ink-muted">
						Au moins 3 caractères. Ce motif sera consigné dans le journal d'audit.
					</p>
				</div>

				<div class="flex items-center justify-end gap-3 pt-2">
					<button
						type="button"
						class="btn btn-secondary px-4 py-2 text-sm"
						onclick={() => (showReopenModal = false)}
						disabled={isReopening}
					>
						Annuler
					</button>
					<button
						type="submit"
						class="btn btn-primary px-4 py-2 text-sm"
						disabled={isReopening || reopenedReason.trim().length < 3}
					>
						{isReopening ? 'Réouverture en cours...' : 'Confirmer la réouverture'}
					</button>
				</div>
			</form>
		</div>
	</div>
{/if}
