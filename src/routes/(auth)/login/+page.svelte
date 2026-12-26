<script lang="ts">
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import { untrack } from 'svelte';
	import { superForm } from 'sveltekit-superforms';
	import Alert from '#lib/components/ui/Alert.svelte';
	import PasswordField from '#lib/components/ui/PasswordField.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';

	let { data } = $props();

	const { form, errors, message, enhance, submitting } = superForm(
		untrack(() => data.form),
		{
			resetForm: false
		}
	);
</script>

<svelte:head><title>Connexion · Z_Pilot</title></svelte:head>

<section aria-labelledby="login-title">
	<h1 id="login-title" class="mt-2 text-3xl font-semibold">Connexion</h1>
	<p class="mt-2 text-sm text-ink-muted">Accédez à vos tâches et rapports d’activité.</p>

	{#if $message}
		<div class="mt-5"><Alert tone="danger">{$message}</Alert></div>
	{/if}

	<form method="POST" use:enhance class="mt-8 space-y-5" novalidate>
		<TextField
			label="Nom d’utilisateur"
			name="username"
			placeholder="Votre identifiant"
			autocomplete="username"
			autocapitalize="none"
			spellcheck="false"
			bind:value={$form.username}
			errors={$errors.username}
		/>
		<PasswordField
			label="Mot de passe"
			name="password"
			placeholder="Votre mot de passe"
			autocomplete="current-password"
			bind:value={$form.password}
			errors={$errors.password}
		/>
		<button class="btn btn-primary w-full" disabled={$submitting}>
			{$submitting ? 'Connexion…' : 'Se connecter'}
			<ArrowRight class="size-4" aria-hidden="true" /></button
		>
	</form>
	<p class="mt-6 text-center text-xs leading-relaxed text-ink-muted">
		Un problème de connexion ? Contactez votre administrateur.
	</p>
</section>
