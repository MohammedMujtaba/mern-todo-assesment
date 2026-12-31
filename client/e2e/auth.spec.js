import { test, expect } from '@playwright/test';
import { uniqueEmail } from './helpers';

test.describe('Authentication', () => {
  test('shows validation errors under the fields', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Sign up' }).click();
    await page.locator('form').getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByText('Name is required')).toBeVisible();
    await expect(page.getByText('Email is required')).toBeVisible();
    await expect(page.getByText('Password is required')).toBeVisible();

    await page.getByLabel('Email').fill('wrong@email');
    await page.getByLabel('Password').fill('123');
    await page.locator('form').getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByText('Please enter a valid email')).toBeVisible();
    await expect(page.getByText('Password must be at least 6 characters')).toBeVisible();

    await page.getByLabel('Name').fill('Ali');
    await expect(page.getByText('Name is required')).toBeHidden();
  });

  test('registers, keeps the session after reload and logs out', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Sign up' }).click();
    await page.getByLabel('Name').fill('Mujtaba');
    await page.getByLabel('Email').fill(uniqueEmail());
    await page.getByLabel('Password').fill('secret123');
    await page.locator('form').getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByPlaceholder('What do you need to do?')).toBeVisible();

    await page.reload();
    await expect(page.getByPlaceholder('What do you need to do?')).toBeVisible();

    await page.getByRole('button', { name: 'Log out' }).click();
    await expect(page.getByText('Log in to see your tasks')).toBeVisible();

    await page.reload();
    await expect(page.getByText('Log in to see your tasks')).toBeVisible();
  });

  test('stores the token in an httpOnly cookie, not localStorage', async ({ page, context }) => {
    await page.goto('/');
    await page.request.post('/api/auth/register', {
      data: { name: 'Cookie', email: uniqueEmail(), password: 'secret123' },
    });

    const cookie = (await context.cookies()).find((c) => c.name === 'token');
    expect(cookie).toBeTruthy();
    expect(cookie.httpOnly).toBe(true);

    const storage = await page.evaluate(() => JSON.stringify(window.localStorage));
    expect(storage).not.toContain('token');
    expect(await page.evaluate(() => document.cookie)).not.toContain('token');
  });

  test('logs in and shows server errors', async ({ page }) => {
    const email = uniqueEmail();
    await page.request.post('/api/auth/register', {
      data: { name: 'Login', email, password: 'secret123' },
    });
    await page.request.post('/api/auth/logout');

    await page.goto('/');
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password').fill('wrongpass');
    await page.getByRole('button', { name: 'Log in' }).click();
    await expect(page.getByRole('alert')).toHaveText('Invalid email or password');

    await page.getByLabel('Password').fill('secret123');
    await page.getByRole('button', { name: 'Log in' }).click();
    await expect(page.getByPlaceholder('What do you need to do?')).toBeVisible();
  });

  test('shows an error when the email is already registered', async ({ page }) => {
    const email = uniqueEmail();
    await page.request.post('/api/auth/register', {
      data: { name: 'First', email, password: 'secret123' },
    });
    await page.request.post('/api/auth/logout');

    await page.goto('/');
    await page.getByRole('button', { name: 'Sign up' }).click();
    await page.getByLabel('Name').fill('Second');
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password').fill('secret123');
    await page.locator('form').getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('alert')).toHaveText('Email is already registered');
  });
});
