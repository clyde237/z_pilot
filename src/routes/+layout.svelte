<script lang="ts">
	import '@fontsource-variable/public-sans';
	import './layout.css';
	import favicon from '#lib/assets/brand/pilot.svg';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	function syncTheme(event: StorageEvent) {
		if (event.key === 'z-pilot.theme' || event.key === null) {
			document.documentElement.dataset.theme = event.newValue === 'dark' ? 'dark' : 'light';
		}
	}
</script>

<svelte:window onstorage={syncTheme} />

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>Z_Pilot · Hôtel Zingana</title>
</svelte:head>

{@render children()}
