import { expect, test } from '@playwright/test';

test('a signed-out visitor is sent to the login page', async ({ page }) => {
	await page.goto('/admin/utilisateurs');
	await expect(page).toHaveURL(/\/login\?redirectTo=%2Fadmin%2Futilisateurs$/);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Connexion');
});

test('le thème clair est proposé par défaut et le choix est conservé', async ({ page }) => {
	await page.emulateMedia({ colorScheme: 'dark' });
	await page.goto('/login');
	const root = page.locator('html');
	await expect(root).toHaveCSS('color-scheme', 'light');
	await page.getByRole('button', { name: 'Passer au thème sombre' }).click();
	await expect(root).toHaveCSS('color-scheme', 'dark');
	await page.emulateMedia({ colorScheme: 'light' });
	await page.reload();
	await expect(root).toHaveCSS('color-scheme', 'dark');
	await page.getByRole('button', { name: 'Passer au thème clair' }).press('Enter');
	await page.reload();
	await expect(root).toHaveCSS('color-scheme', 'light');
});
