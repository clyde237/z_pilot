<script lang="ts">
	import { resolve } from '$app/paths';
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import { formatWeekLabel } from '#lib/format.js';
	import type { Snippet } from 'svelte';

	interface Props {
		title: string;
		route:
			'/(app)/mon-espace' | '/(app)/equipe' | '/(app)/equipe/objectifs' | '/(app)/rapports/hebdo';
		period: { weekStart: string; prevWeek: string; nextWeek: string; isCurrentWeek?: boolean };
		children?: Snippet;
	}
	let { title, route, period, children }: Props = $props();
	const label = $derived(formatWeekLabel(period.weekStart));
</script>

<div class="flex flex-wrap items-center justify-between gap-4">
	<h1>{title}</h1>
	<div class="flex max-w-full flex-wrap items-center gap-3">
		<nav class="period" aria-label="Choisir la semaine">
			<a
				href={resolve(`${route}/[semaine]` as const, { semaine: period.prevWeek })}
				aria-label="Semaine précédente"
				title="Semaine précédente"><ChevronLeft class="size-4" /></a
			>
			<span class="px-1 sm:px-2">{label}</span>
			<a
				href={resolve(`${route}/[semaine]` as const, { semaine: period.nextWeek })}
				aria-label="Semaine suivante"
				title="Semaine suivante"><ChevronRight class="size-4" /></a
			>
		</nav>
		{#if period.isCurrentWeek === false}<a
				href={resolve(route)}
				class="btn btn-ghost text-accent-ink">Cette semaine</a
			>{/if}
		{@render children?.()}
	</div>
</div>
