import { expect } from '@playwright/test';

export const uniqueEmail = () =>
  `user${Date.now()}${Math.floor(Math.random() * 10000)}@example.com`;

export const registerAndOpen = async (page) => {
  const user = { name: 'Test User', email: uniqueEmail(), password: 'secret123' };
  const response = await page.request.post('/api/auth/register', { data: user });
  expect(response.ok()).toBeTruthy();
  await page.goto('/');
  await expect(page.getByPlaceholder('What do you need to do?')).toBeVisible();
  return user;
};

export const addTask = async (page, title) => {
  await page.getByPlaceholder('What do you need to do?').fill(title);
  await page.getByRole('button', { name: 'ADD' }).click();
  await expect(taskRow(page, title)).toBeVisible();
};

export const taskRow = (page, title) =>
  page.getByRole('listitem').filter({ has: page.getByText(title, { exact: true }) });

export const taskTitles = (page) => page.getByRole('listitem').locator('p').allTextContents();

export const selectOption = async (page, label, option) => {
  await page.getByRole('combobox', { name: label }).click();
  await page.getByRole('option', { name: option, exact: true }).click();
};
