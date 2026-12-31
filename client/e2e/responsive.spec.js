import { test, expect } from '@playwright/test';
import { addTask, registerAndOpen } from './helpers';

test('layout fits the screen without horizontal scrolling', async ({ page }) => {
  await registerAndOpen(page);
  await addTask(page, 'A fairly long task title to check that text wraps nicely on small screens');

  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth
  );
  expect(hasOverflow).toBe(false);

  await expect(page.getByRole('tab', { name: 'Personal' })).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Professional' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'ADD' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Clear Completed' })).toBeVisible();
});
