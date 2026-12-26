<script lang="ts">
	import ThemeToggle from '#lib/components/ui/ThemeToggle.svelte';
	import MapPin from '@lucide/svelte/icons/map-pin';
	import Wordmark from '#lib/components/ui/Wordmark.svelte';
	import landscape from '#lib/assets/brand/highlands.webp';
	let { children } = $props();
</script>

<main class="auth grid min-h-dvh bg-surface p-3 sm:p-5 lg:grid-cols-2">
	<div class="relative isolate min-h-36 overflow-hidden rounded-2xl lg:rounded-3xl">
		<img
			src={landscape}
			alt=""
			class="absolute inset-0 -z-10 size-full object-cover object-[center_60%]"
			fetchpriority="high"
		/>
		<div
			class="absolute inset-x-0 bottom-0 bg-linear-to-t from-[#0c165b]/80 to-transparent px-6 pt-16 pb-5 text-white lg:p-12 lg:pt-32"
		>
			<p class="text-2xl font-semibold tracking-[-0.04em] lg:text-4xl">Hôtel Zingana</p>
			<p class="mt-2 flex items-center gap-1.5 text-sm text-white/90">
				<MapPin class="size-4" aria-hidden="true" />Bafoussam, Cameroun
			</p>
		</div>
	</div>
	<div class="flex items-center justify-center px-3 py-9 sm:px-10">
		<div class="w-full max-w-[23rem]">
			<div class="mb-8 flex items-center justify-between lg:mb-12"><Wordmark /><ThemeToggle /></div>
			{@render children()}
		</div>
	</div>
</main>

<style>
	@media (width < 64rem) {
		.auth {
			grid-template-rows: clamp(9rem, 25dvh, 16rem) 1fr;
		}
	}
	.auth :global(.input),
	.auth :global(.btn-primary) {
		min-height: 3rem;
	}
</style>
