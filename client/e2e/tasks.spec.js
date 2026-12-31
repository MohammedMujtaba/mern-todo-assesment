import { test, expect } from '@playwright/test';
import { addTask, registerAndOpen, selectOption, taskRow, taskTitles } from './helpers';

test.describe('Tasks', () => {
  test.beforeEach(async ({ page }) => {
    await registerAndOpen(page);
  });

  test('adds tasks to the selected category', async ({ page }) => {
    await addTask(page, 'Buy groceries');
    await expect(page.getByRole('tab', { name: 'Personal' })).toHaveAttribute('aria-selected', 'true');

    await page.getByRole('tab', { name: 'Professional' }).click();
    await expect(taskRow(page, 'Buy groceries')).toHaveCount(0);
    await addTask(page, 'Prepare sprint demo');

    await page.getByRole('tab', { name: 'Personal' }).click();
    await expect(taskRow(page, 'Buy groceries')).toBeVisible();
    await expect(taskRow(page, 'Prepare sprint demo')).toHaveCount(0);
  });

  test('does not add an empty task', async ({ page }) => {
    await page.getByRole('button', { name: 'ADD' }).click();
    await expect(page.getByText('Please enter a task')).toBeVisible();
    await expect(page.getByText('No tasks here yet')).toBeVisible();

    await page.getByPlaceholder('What do you need to do?').fill('   ');
    await page.getByRole('button', { name: 'ADD' }).click();
    await expect(page.getByText('No tasks here yet')).toBeVisible();
  });

  test('keeps tasks after a page reload', async ({ page }) => {
    await addTask(page, 'Saved in MongoDB');
    await page.reload();
    await expect(taskRow(page, 'Saved in MongoDB')).toBeVisible();
  });

  test('marks a task as completed and pending again', async ({ page }) => {
    await addTask(page, 'Call the bank');
    await addTask(page, 'Pay bills');

    const checkbox = taskRow(page, 'Call the bank').getByRole('checkbox');
    await checkbox.check();
    await expect(checkbox).toBeChecked();
    await expect(taskRow(page, 'Call the bank').getByText('Call the bank')).toHaveCSS(
      'text-decoration-line',
      'line-through'
    );
    await expect(page.getByText('50% done')).toBeVisible();

    await checkbox.uncheck();
    await expect(checkbox).not.toBeChecked();
    await expect(page.getByText('0% done')).toBeVisible();
  });

  test('edits the title, category and due date', async ({ page }) => {
    await addTask(page, 'Old title');

    await taskRow(page, 'Old title').getByRole('button', { name: 'Edit' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('Title', { exact: true }).fill('New title');
    await dialog.getByLabel('Due date').fill('2030-05-20');
    await dialog.getByRole('button', { name: 'Save' }).click();

    await expect(dialog).toBeHidden();
    await expect(taskRow(page, 'New title')).toContainText('Due 20 May 2030');
    await expect(page.getByText('Task updated')).toBeVisible();

    await taskRow(page, 'New title').getByRole('button', { name: 'Edit' }).click();
    await dialog.getByRole('combobox', { name: 'Category' }).click();
    await page.getByRole('option', { name: 'Professional' }).click();
    await dialog.getByRole('button', { name: 'Save' }).click();

    await expect(taskRow(page, 'New title')).toHaveCount(0);
    await page.getByRole('tab', { name: 'Professional' }).click();
    await expect(taskRow(page, 'New title')).toBeVisible();
  });

  test('shows an error when saving an empty title', async ({ page }) => {
    await addTask(page, 'Some task');
    await taskRow(page, 'Some task').getByRole('button', { name: 'Edit' }).click();

    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('Title', { exact: true }).fill('');
    await dialog.getByRole('button', { name: 'Save' }).click();

    await expect(dialog.getByText('Please enter a task')).toBeVisible();
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(taskRow(page, 'Some task')).toBeVisible();
  });

  test('deletes a task with an animation', async ({ page }) => {
    await addTask(page, 'Keep me');
    await addTask(page, 'Delete me');

    await taskRow(page, 'Delete me').getByRole('button', { name: 'Delete' }).click();

    await expect(taskRow(page, 'Delete me')).toHaveCount(0);
    await expect(taskRow(page, 'Keep me')).toBeVisible();
    await expect(page.getByText('Task deleted')).toBeVisible();

    await page.reload();
    await expect(taskRow(page, 'Delete me')).toHaveCount(0);
  });

  test('clears completed tasks in the current category only', async ({ page }) => {
    const clearButton = page.getByRole('button', { name: 'Clear Completed' });

    await page.getByRole('tab', { name: 'Professional' }).click();
    await addTask(page, 'Work done');
    await taskRow(page, 'Work done').getByRole('checkbox').check();
    await expect(taskRow(page, 'Work done').getByRole('checkbox')).toBeChecked();
    await page.getByRole('tab', { name: 'Personal' }).click();

    await addTask(page, 'Done 1');
    await addTask(page, 'Done 2');
    await addTask(page, 'Not done');
    await expect(clearButton).toBeDisabled();

    await taskRow(page, 'Done 1').getByRole('checkbox').check();
    await taskRow(page, 'Done 2').getByRole('checkbox').check();
    await expect(clearButton).toBeEnabled();

    await clearButton.click();
    await expect(page.getByText('2 completed task(s) cleared')).toBeVisible();
    await expect(taskRow(page, 'Done 1')).toHaveCount(0);
    await expect(taskRow(page, 'Done 2')).toHaveCount(0);
    await expect(taskRow(page, 'Not done')).toBeVisible();
    await expect(clearButton).toBeDisabled();

    await page.getByRole('tab', { name: 'Professional' }).click();
    await expect(taskRow(page, 'Work done')).toBeVisible();
  });

  test('searches tasks by title', async ({ page }) => {
    await addTask(page, 'Buy milk');
    await addTask(page, 'Write report');

    await page.getByPlaceholder('Search tasks').fill('MILK');
    await expect(taskRow(page, 'Write report')).toHaveCount(0);
    await expect(taskRow(page, 'Buy milk')).toBeVisible();

    await page.getByPlaceholder('Search tasks').fill('nothing like this');
    await expect(page.getByText('No matching tasks')).toBeVisible();
  });

  test('filters by status', async ({ page }) => {
    await addTask(page, 'Pending task');
    await addTask(page, 'Finished task');
    await taskRow(page, 'Finished task').getByRole('checkbox').check();
    await expect(taskRow(page, 'Finished task').getByRole('checkbox')).toBeChecked();

    await selectOption(page, 'Status', 'Completed');
    await expect(taskRow(page, 'Pending task')).toHaveCount(0);
    await expect(taskRow(page, 'Finished task')).toBeVisible();

    await selectOption(page, 'Status', 'Pending');
    await expect(taskRow(page, 'Finished task')).toHaveCount(0);
    await expect(taskRow(page, 'Pending task')).toBeVisible();

    await taskRow(page, 'Pending task').getByRole('checkbox').check();
    await expect(taskRow(page, 'Pending task')).toHaveCount(0);
  });

  test('sorts by title and due date, and highlights overdue tasks', async ({ page }) => {
    await addTask(page, 'Charlie');
    await addTask(page, 'Alpha');
    await addTask(page, 'Bravo');

    const setDueDate = async (title, date) => {
      await taskRow(page, title).getByRole('button', { name: 'Edit' }).click();
      await page.getByRole('dialog').getByLabel('Due date').fill(date);
      await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click();
      await expect(page.getByRole('dialog')).toBeHidden();
    };
    await setDueDate('Charlie', '2020-01-01');
    await setDueDate('Bravo', '2031-01-01');

    await expect(taskRow(page, 'Charlie')).toContainText('Overdue');
    await expect(taskRow(page, 'Bravo')).toContainText('Due 1 Jan 2031');

    await selectOption(page, 'Sort by', 'A - Z');
    await expect.poll(() => taskTitles(page)).toEqual(['Alpha', 'Bravo', 'Charlie']);

    await selectOption(page, 'Sort by', 'Due date');
    await expect.poll(() => taskTitles(page)).toEqual(['Charlie', 'Bravo', 'Alpha']);

    await selectOption(page, 'Sort by', 'Oldest');
    await expect.poll(() => taskTitles(page)).toEqual(['Charlie', 'Alpha', 'Bravo']);
  });

  test('updates the stats', async ({ page }) => {
    await addTask(page, 'One');
    await addTask(page, 'Two');
    await addTask(page, 'Three');
    await addTask(page, 'Four');
    await taskRow(page, 'One').getByRole('checkbox').check();

    await expect(page.getByText('25% done')).toBeVisible();
    const statValue = (label) =>
      page.getByText(label, { exact: true }).locator('xpath=preceding-sibling::p[1]');
    await expect(statValue('Total')).toHaveText('4');
    await expect(statValue('Pending')).toHaveText('3');
  });
});
