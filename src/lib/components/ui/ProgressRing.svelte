<script lang="ts">
	let { value }: { value: number | null } = $props();
</script>

<svg
	viewBox="0 0 80 80"
	class="size-16 shrink-0 text-accent sm:size-20"
	aria-hidden="true"
	fill="none"
	stroke-width="7"
>
	<circle cx="40" cy="40" r="35" stroke="var(--color-surface-muted)" />
	{#if value}
		<circle
			cx="40"
			cy="40"
			r="35"
			pathLength="100"
			stroke="currentColor"
			stroke-linecap="round"
			transform="rotate(-90 40 40)"
			stroke-dasharray="{value} 100"
			class="transition-all duration-300"
		/>
	{/if}
</svg>
