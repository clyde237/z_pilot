<script lang="ts">
	import ThemeToggle from '#lib/components/ui/ThemeToggle.svelte';
	import { resolve } from '$app/paths';
	import Bell from '@lucide/svelte/icons/bell';
	import Calendar from '@lucide/svelte/icons/calendar';
	import CalendarRange from '@lucide/svelte/icons/calendar-range';
	import CheckCheck from '@lucide/svelte/icons/check-check';
	import CheckSquare from '@lucide/svelte/icons/check-square';
	import Clock from '@lucide/svelte/icons/clock';
	import ExternalLink from '@lucide/svelte/icons/external-link';
	import FileText from '@lucide/svelte/icons/file-text';
	import LogOut from '@lucide/svelte/icons/log-out';
	import Menu from '@lucide/svelte/icons/menu';
	import X from '@lucide/svelte/icons/x';
	import { MediaQuery } from 'svelte/reactivity';
	import { afterNavigate, invalidateAll } from '$app/navigation';
	import { page } from '$app/state';
	import Wordmark from '#lib/components/ui/Wordmark.svelte';
	import Building from '@lucide/svelte/icons/building-2';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import PanelLeft from '@lucide/svelte/icons/panel-left';
	import { roleLabels } from '#lib/domain/roles.js';
	import { formatDateTime, initialsOf } from '#lib/format.js';
	import { NAVIGATION_SECTIONS, navigationFor } from '#lib/navigation.js';

	let { data, children } = $props();

	// Below lg the sidebar is a drawer; true on the server so a desktop first paint stays usable.
	const desktop = new MediaQuery('min-width: 1024px', true);
	let menuOpen = $state(false);
	let collapsed = $state(false);
	let notifPanelOpen = $state(false);
	let notifContainerRef = $state<HTMLDivElement | null>(null);

	const sections = $derived.by(() => {
		const items = navigationFor(data.user);
		return NAVIGATION_SECTIONS.map((section) => ({
			section,
			items: items.filter((item) => item.section === section)
		})).filter((group) => group.items.length > 0);
	});

	const currentItem = $derived(
		navigationFor(data.user)
			.filter(({ route }) => page.route.id === route || page.route.id?.startsWith(route + '/'))
			.sort((a, b) => b.route.length - a.route.length)[0]
	);

	function getNotificationIcon(type: string) {
		switch (type) {
			case 'daily_reminder':
				return Clock;
			case 'task_assigned':
				return CheckSquare;
			case 'week_ready_to_close':
				return Calendar;
			case 'month_ready':
				return CalendarRange;
			case 'weekly_report_published':
				return FileText;
			default:
				return Bell;
		}
	}

	async function handleMarkAsRead(id: string, link: string | null) {
		try {
			await fetch('/api/notifications/read', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ id })
			});
			await invalidateAll();
		} catch {
			// ignore network error
		}
		notifPanelOpen = false;
		if (link) {
			window.location.href = link;
		}
	}

	async function handleMarkAllAsRead() {
		try {
			await fetch('/api/notifications/read-all', {
				method: 'POST'
			});
			await invalidateAll();
		} catch {
			// ignore network error
		}
	}

	afterNavigate(() => {
		menuOpen = false;
		notifPanelOpen = false;
	});
</script>

<svelte:window
	onkeydown={(event) => {
		if (event.key === 'Escape') {
			menuOpen = false;
			notifPanelOpen = false;
		}
	}}
	onclick={(event) => {
		if (notifPanelOpen && notifContainerRef && !notifContainerRef.contains(event.target as Node)) {
			notifPanelOpen = false;
		}
	}}
/>

<a
	href="#contenu"
	class="sr-only z-50 rounded-lg bg-surface px-4 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
>
	Aller au contenu
</a>

<div class="workspace min-h-dvh lg:grid" class:collapsed>
	{#if menuOpen && !desktop.current}
		<button
			type="button"
			class="fixed inset-0 z-30 bg-navy-950/60"
			aria-label="Fermer le menu"
			onclick={() => (menuOpen = false)}
		></button>
	{/if}

	<aside
		id="app-sidebar"
		class={[
			'fixed inset-y-0 left-0 z-40 flex w-[min(17rem,88vw)] flex-col border-r border-line bg-surface transition-transform duration-200 lg:w-full',
			'lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0',
			menuOpen ? 'translate-x-0' : '-translate-x-full'
		]}
		inert={!desktop.current && !menuOpen}
		aria-label="Menu principal"
	>
		<div class="flex h-17 shrink-0 items-center justify-between px-5">
			<Wordmark />
			<button
				type="button"
				class="btn btn-ghost px-3 lg:hidden"
				onclick={() => (menuOpen = false)}
				aria-label="Fermer le menu"><X class="size-5" /></button
			>
		</div>
		<nav class="flex-1 overflow-y-auto px-3 pb-5" aria-label="Navigation principale">
			{#each sections as { section, items } (section)}
				<p class="mt-7 mb-2 px-3 text-xs font-medium text-ink-muted">{section}</p>
				<ul class="space-y-1">
					{#each items as item (item.route)}
						{@const current = currentItem?.route === item.route}
						<li>
							<a
								href={resolve(item.route)}
								aria-current={current ? 'page' : undefined}
								class={[
									'flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-sm transition-colors',
									current
										? 'bg-accent-soft font-semibold text-accent-ink'
										: 'font-medium text-ink-muted hover:bg-surface-muted hover:text-ink'
								]}
							>
								<item.icon class="size-[18px] shrink-0" aria-hidden="true" />{item.label}
							</a>
						</li>
					{/each}
				</ul>
			{/each}
		</nav>
		<div class="mx-4 flex items-center gap-2 border-t border-line py-4">
			<a
				href={resolve('/(app)/profil')}
				class="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl py-1 hover:bg-surface-muted"
				title="Mon profil"
			>
				<span class="avatar">{initialsOf(data.user.fullName)}</span>
				<span class="min-w-0"
					><span class="block truncate text-sm font-semibold">{data.user.fullName}</span><span
						class="block text-xs text-ink-muted">{roleLabels(data.user).join(' · ')}</span
					></span
				>
			</a>
			<form method="POST" action="/logout">
				<button class="btn btn-ghost w-11 px-0" title="Se déconnecter" aria-label="Se déconnecter"
					><LogOut class="size-[18px]" /></button
				>
			</form>
		</div>
	</aside>
	<div class="flex min-w-0 flex-col" inert={menuOpen && !desktop.current}>
		<header
			class="sticky top-0 z-20 flex h-17 items-center gap-3 border-b border-line bg-surface/95 px-4 backdrop-blur sm:px-7"
		>
			<button
				type="button"
				class="btn btn-ghost -ml-2 w-11 px-0"
				aria-label={(desktop.current && !collapsed) || (!desktop.current && menuOpen)
					? 'Fermer le menu'
					: 'Ouvrir le menu'}
				aria-controls="app-sidebar"
				aria-expanded={desktop.current ? !collapsed : menuOpen}
				onclick={() => {
					if (desktop.current) collapsed = !collapsed;
					else menuOpen = true;
				}}
			>
				<PanelLeft class="hidden size-[19px] lg:block" /><Menu class="size-5 lg:hidden" />
			</button>
			<div class="flex min-w-0 items-center gap-3 text-sm font-medium">
				<span class="hidden items-center gap-2 border-l border-line pl-5 text-ink-muted sm:flex"
					><Building class="size-4" />Hôtel Zingana</span
				>
				<ChevronRight class="hidden size-3.5 text-ink-muted sm:block" />
				<span class="truncate">{currentItem?.label ?? 'Notifications'}</span>
			</div>
			<div class="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
				<ThemeToggle />
				<!-- Notification Bell & Dropdown (EF-NOT-01) -->
				<div class="relative" bind:this={notifContainerRef}>
					<button
						type="button"
						class="relative flex size-11 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
						aria-label="Notifications"
						aria-expanded={notifPanelOpen}
						onclick={() => (notifPanelOpen = !notifPanelOpen)}
					>
						<Bell class="size-5" aria-hidden="true" />
						{#if data.unreadCount > 0}
							<span
								class="absolute top-2 right-2 flex size-4 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-on-accent"
							>
								{data.unreadCount > 9 ? '9+' : data.unreadCount}
							</span>
						{/if}
					</button>

					{#if notifPanelOpen}
						<div
							class="absolute top-full -right-12 z-50 mt-2 max-h-[calc(100dvh-6rem)] w-[min(22rem,92vw)] overflow-y-auto rounded-2xl border border-line bg-surface p-4 text-left shadow-xl sm:w-96 lg:right-0"
							role="region"
							aria-label="Panneau des notifications"
						>
							<div class="flex items-center justify-between border-b border-line pb-3">
								<div class="flex items-center gap-2">
									<p class="text-sm font-semibold text-ink">Notifications</p>
									{#if data.unreadCount > 0}
										<span
											class="rounded-full bg-accent-soft px-2 py-0.5 text-xs font-bold text-accent-ink"
										>
											{data.unreadCount}
										</span>
									{/if}
								</div>
								{#if data.unreadCount > 0}
									<button
										type="button"
										class="flex items-center gap-1 text-xs font-semibold text-accent-ink hover:underline"
										onclick={handleMarkAllAsRead}
									>
										<CheckCheck class="size-3.5" aria-hidden="true" />
										<span>Tout marquer comme lu</span>
									</button>
								{/if}
							</div>

							<div class="max-h-80 divide-y divide-line/40 overflow-y-auto py-2">
								{#if data.recentNotifications.length === 0}
									<div class="py-8 text-center">
										<p class="text-xs text-ink-muted">Aucune notification pour le moment.</p>
									</div>
								{:else}
									{#each data.recentNotifications as notif (notif.id)}
										{@const IconComponent = getNotificationIcon(notif.type)}
										<div
											class={[
												'flex items-start gap-3 rounded-xl p-2.5 transition-colors',
												notif.readAt
													? 'hover:bg-surface-muted/50'
													: 'bg-accent-soft/20 hover:bg-accent-soft/30'
											]}
										>
											<div class="mt-0.5 shrink-0 text-accent-ink" aria-hidden="true">
												<IconComponent class="size-4" />
											</div>
											<div class="min-w-0 flex-1 space-y-1">
												<button
													type="button"
													class="block w-full cursor-pointer text-left text-xs leading-snug font-medium text-ink hover:underline"
													onclick={() => handleMarkAsRead(notif.id, notif.link)}
												>
													{notif.message}
												</button>
												<div
													class="flex items-center justify-between font-mono text-[11px] text-ink-muted"
												>
													<span>{formatDateTime(new Date(notif.createdAt))}</span>
													{#if !notif.readAt}
														<span class="size-1.5 rounded-full bg-accent" aria-label="Non lue"
														></span>
													{/if}
												</div>
											</div>
										</div>
									{/each}
								{/if}
							</div>

							<div class="border-t border-line pt-2 text-center">
								<a
									href={resolve('/(app)/notifications')}
									class="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-ink hover:underline"
									onclick={() => (notifPanelOpen = false)}
								>
									<span>Voir toutes les notifications</span>
									<ExternalLink class="size-3" aria-hidden="true" />
								</a>
							</div>
						</div>
					{/if}
				</div>

				<a class="avatar lg:hidden" href={resolve('/(app)/profil')} aria-label="Mon profil"
					>{initialsOf(data.user.fullName)}</a
				>
			</div>
		</header>
		<main
			id="contenu"
			class="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-7 sm:py-8 xl:px-11 xl:py-10"
		>
			{@render children()}
		</main>
	</div>
</div>

<style>
	@media (width >= 64rem) {
		.workspace {
			grid-template-columns: 15.5rem minmax(0, 1fr);
		}
		.collapsed {
			grid-template-columns: minmax(0, 1fr);
		}
		.collapsed aside {
			display: none;
		}
	}
</style>
