import { test, expect } from '@playwright/test';
import { addTask, registerAndOpen, selectOption, taskRow, taskTitles } from './helpers';

const dragTask = async (page, fromTitle, toTitle) => {
  const handle = taskRow(page, fromTitle).getByRole('button', { name: 'Drag to reorder' });
  const target = taskRow(page, toTitle);
  const from = await handle.boundingBox();
  const to = await target.boundingBox();

  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + from.width / 2, to.y + to.height / 2 + 5, { steps: 15 });
  await page.mouse.up();
};

test.describe('Drag and drop', () => {
  test.beforeEach(async ({ page }) => {
    await registerAndOpen(page);
    for (const title of ['Task 3', 'Task 2', 'Task 1']) {
      await addTask(page, title);
    }
    await expect.poll(() => taskTitles(page)).toEqual(['Task 1', 'Task 2', 'Task 3']);
  });

  test('reorders tasks with the mouse and saves the order', async ({ page }) => {
    const saved = page.waitForResponse('**/api/tasks/reorder');
    await dragTask(page, 'Task 1', 'Task 3');
    await saved;
    await expect.poll(() => taskTitles(page)).toEqual(['Task 2', 'Task 3', 'Task 1']);

    await page.reload();
    await expect.poll(() => taskTitles(page)).toEqual(['Task 2', 'Task 3', 'Task 1']);
  });

  test('reorders tasks with the keyboard', async ({ page }) => {
    await taskRow(page, 'Task 3').getByRole('button', { name: 'Drag to reorder' }).focus();
    for (const key of ['Space', 'ArrowUp', 'ArrowUp', 'Space']) {
      await page.keyboard.press(key);
      await page.waitForTimeout(150);
    }

    await expect.poll(() => taskTitles(page)).toEqual(['Task 3', 'Task 1', 'Task 2']);
  });

  test('hides drag handles when sorting or searching', async ({ page }) => {
    const handles = page.getByRole('button', { name: 'Drag to reorder' });
    await expect(handles).toHaveCount(3);

    await selectOption(page, 'Sort by', 'Newest');
    await expect(handles).toHaveCount(0);

    await selectOption(page, 'Sort by', 'My order');
    await expect(handles).toHaveCount(3);

    await page.getByPlaceholder('Search tasks').fill('Task');
    await expect(handles).toHaveCount(0);
  });
});
