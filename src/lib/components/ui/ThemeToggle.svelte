<script lang="ts">
	import Moon from '@lucide/svelte/icons/moon';
	import Sun from '@lucide/svelte/icons/sun';

	function toggleTheme() {
		const root = document.documentElement;
		const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
		root.dataset.theme = next;
		try {
			localStorage.setItem('z-pilot.theme', next);
		} catch {
			// Storage may be blocked. Keep the selected theme for this document.
		}
	}
</script>

<button
	type="button"
	onclick={toggleTheme}
	class="group inline-grid size-11 shrink-0 place-items-center rounded-full text-ink-muted transition-colors hover:bg-accent-soft hover:text-accent-ink focus-visible:bg-accent-soft"
>
	<span class="grid size-full place-items-center dark:hidden" title="Passer au thème sombre">
		<Moon class="size-5 transition-transform group-hover:-rotate-12" aria-hidden="true" />
		<span class="sr-only">Passer au thème sombre</span>
	</span>
	<span class="hidden size-full place-items-center dark:grid" title="Passer au thème clair">
		<Sun class="size-5 transition-transform group-hover:rotate-45" aria-hidden="true" />
		<span class="sr-only">Passer au thème clair</span>
	</span>
</button>
