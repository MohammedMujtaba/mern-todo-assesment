import { test, expect } from '@playwright/test';
import { addTask, registerAndOpen, taskRow } from './helpers';

test.describe('Loading and error handling', () => {
  test('shows the API error message when adding fails', async ({ page }) => {
    await registerAndOpen(page);
    await page.route('**/api/tasks', (route) =>
      route.request().method() === 'POST'
        ? route.fulfill({ status: 500, json: { message: 'Could not save the task' } })
        : route.continue()
    );

    await page.getByPlaceholder('What do you need to do?').fill('Will fail');
    await page.getByRole('button', { name: 'ADD' }).click();

    await expect(page.getByRole('alert')).toContainText('Could not save the task');
    await expect(page.getByPlaceholder('What do you need to do?')).toHaveValue('Will fail');
  });

  test('shows a retry button when tasks fail to load', async ({ page }) => {
    await registerAndOpen(page);
    await addTask(page, 'Loaded later');

    await page.route('**/api/tasks?*', (route) =>
      route.fulfill({ status: 500, json: { message: 'Database is down' } })
    );
    await page.reload();
    await expect(page.getByRole('alert')).toContainText('Database is down');

    await page.unroute('**/api/tasks?*');
    await page.getByRole('button', { name: 'Retry' }).click();
    await expect(taskRow(page, 'Loaded later')).toBeVisible();
  });

  test('shows loading skeletons while tasks load', async ({ page }) => {
    await registerAndOpen(page);
    await page.route('**/api/tasks?*', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      await route.continue();
    });

    await page.reload();
    await expect(page.locator('.MuiSkeleton-root').first()).toBeVisible();
    await expect(page.getByText('No tasks here yet')).toBeVisible();
  });

  test('tells the user when the server cannot be reached', async ({ page }) => {
    await page.goto('/');
    await page.route('**/api/auth/login', (route) => route.abort('connectionrefused'));

    await page.getByLabel('Email').fill('someone@example.com');
    await page.getByLabel('Password').fill('secret123');
    await page.getByRole('button', { name: 'Log in' }).click();

    await expect(page.getByRole('alert')).toContainText('Unable to reach the server');
  });
});
