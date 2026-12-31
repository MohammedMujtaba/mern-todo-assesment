import { test, expect } from '@playwright/test';
import { uniqueEmail } from './helpers';

const register = async (request) => {
  const response = await request.post('/api/auth/register', {
    data: { name: 'Api User', email: uniqueEmail(), password: 'secret123' },
  });
  expect(response.status()).toBe(201);
  return response.json();
};

const createTask = async (request, data) => {
  const response = await request.post('/api/tasks', { data });
  expect(response.status()).toBe(201);
  return response.json();
};

test.describe('Tasks REST API', () => {
  test.beforeEach(async ({ request }) => {
    await register(request);
  });

  test('POST /api/tasks creates a task with timestamps', async ({ request }) => {
    const task = await createTask(request, {
      title: 'Write tests',
      category: 'Professional',
      dueDate: '2030-01-15',
    });

    expect(task).toMatchObject({
      title: 'Write tests',
      category: 'Professional',
      isCompleted: false,
      dueDate: '2030-01-15T00:00:00.000Z',
    });
    expect(task.createdAt).toBeTruthy();
    expect(task.updatedAt).toBeTruthy();
  });

  test('GET /api/tasks returns all tasks and supports filters', async ({ request }) => {
    await createTask(request, { title: 'Buy milk', category: 'Personal' });
    await createTask(request, { title: 'Team meeting', category: 'Professional' });

    const all = await (await request.get('/api/tasks')).json();
    expect(all).toHaveLength(2);

    const personal = await (await request.get('/api/tasks?category=Personal')).json();
    expect(personal.map((task) => task.title)).toEqual(['Buy milk']);

    const searched = await (await request.get('/api/tasks?search=MEET')).json();
    expect(searched.map((task) => task.title)).toEqual(['Team meeting']);
  });

  test('GET /api/tasks/:id returns a single task', async ({ request }) => {
    const created = await createTask(request, { title: 'Single task' });

    const response = await request.get(`/api/tasks/${created._id}`);
    expect(response.status()).toBe(200);
    expect((await response.json()).title).toBe('Single task');
  });

  test('PUT /api/tasks/:id updates a task', async ({ request }) => {
    const created = await createTask(request, { title: 'Draft' });

    const response = await request.put(`/api/tasks/${created._id}`, {
      data: { title: 'Final', category: 'Professional', dueDate: null },
    });
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ title: 'Final', category: 'Professional' });
  });

  test('PATCH /api/tasks/:id/toggle switches the status', async ({ request }) => {
    const created = await createTask(request, { title: 'Toggle me' });

    const first = await (await request.patch(`/api/tasks/${created._id}/toggle`)).json();
    expect(first.isCompleted).toBe(true);

    const second = await (await request.patch(`/api/tasks/${created._id}/toggle`)).json();
    expect(second.isCompleted).toBe(false);
  });

  test('DELETE /api/tasks/:id deletes a task', async ({ request }) => {
    const created = await createTask(request, { title: 'Remove me' });

    const response = await request.delete(`/api/tasks/${created._id}`);
    expect(response.status()).toBe(200);

    const after = await request.get(`/api/tasks/${created._id}`);
    expect(after.status()).toBe(404);
  });

  test('DELETE /api/tasks/completed deletes only completed tasks', async ({ request }) => {
    const done = await createTask(request, { title: 'Done' });
    await createTask(request, { title: 'Not done' });
    await request.patch(`/api/tasks/${done._id}/toggle`);

    const response = await request.delete('/api/tasks/completed');
    expect(await response.json()).toMatchObject({ deletedCount: 1 });

    const remaining = await (await request.get('/api/tasks')).json();
    expect(remaining.map((task) => task.title)).toEqual(['Not done']);
  });

  test('DELETE /api/tasks/completed?category= only clears that category', async ({ request }) => {
    const personal = await createTask(request, { title: 'Personal done', category: 'Personal' });
    const work = await createTask(request, { title: 'Work done', category: 'Professional' });
    await request.patch(`/api/tasks/${personal._id}/toggle`);
    await request.patch(`/api/tasks/${work._id}/toggle`);

    const response = await request.delete('/api/tasks/completed?category=Personal');
    expect(await response.json()).toMatchObject({ deletedCount: 1 });

    const remaining = await (await request.get('/api/tasks')).json();
    expect(remaining.map((task) => task.title)).toEqual(['Work done']);

    const invalid = await request.delete('/api/tasks/completed?category=Other');
    expect(invalid.status()).toBe(400);
  });

  test('PATCH /api/tasks/reorder saves the new order', async ({ request }) => {
    const first = await createTask(request, { title: 'First' });
    const second = await createTask(request, { title: 'Second' });

    await request.patch('/api/tasks/reorder', { data: { ids: [first._id, second._id] } });

    const tasks = await (await request.get('/api/tasks')).json();
    expect(tasks.map((task) => task.title)).toEqual(['First', 'Second']);
  });

  test('GET /api/tasks/stats returns counts', async ({ request }) => {
    const done = await createTask(request, { title: 'Done', category: 'Professional' });
    await createTask(request, { title: 'Late', dueDate: '2020-01-01' });
    await request.patch(`/api/tasks/${done._id}/toggle`);

    const stats = await (await request.get('/api/tasks/stats')).json();
    expect(stats).toEqual({
      total: 2,
      completed: 1,
      pending: 1,
      overdue: 1,
      personal: 1,
      professional: 1,
    });
  });

  test('validates request data', async ({ request }) => {
    const invalid = await request.post('/api/tasks', { data: { title: '', category: 'Work' } });
    expect(invalid.status()).toBe(400);
    expect((await invalid.json()).message).toBe(
      'Title is required, Category must be Personal or Professional'
    );

    const badId = await request.get('/api/tasks/123');
    expect(badId.status()).toBe(400);
    expect((await badId.json()).message).toBe('Invalid id');

    const missing = await request.get('/api/tasks/507f1f77bcf86cd799439011');
    expect(missing.status()).toBe(404);

    const badSort = await request.get('/api/tasks?sort=random');
    expect(badSort.status()).toBe(400);
  });

  test('ignores fields that are not allowed', async ({ request }) => {
    const task = await createTask(request, {
      title: 'Sneaky',
      user: '507f1f77bcf86cd799439011',
      isCompleted: true,
    });
    expect(task.isCompleted).toBe(false);
    expect(task.user).not.toBe('507f1f77bcf86cd799439011');
  });
});

test.describe('Auth API', () => {
  test('blocks task routes without login', async ({ request }) => {
    const response = await request.get('/api/tasks');
    expect(response.status()).toBe(401);
  });

  test('users only see their own tasks', async ({ playwright }) => {
    const userA = await playwright.request.newContext({ baseURL: 'http://localhost:5055' });
    const userB = await playwright.request.newContext({ baseURL: 'http://localhost:5055' });
    await register(userA);
    await register(userB);

    const task = await createTask(userA, { title: 'Private task' });

    expect(await (await userB.get('/api/tasks')).json()).toEqual([]);
    expect((await userB.get(`/api/tasks/${task._id}`)).status()).toBe(404);
    expect((await userB.delete(`/api/tasks/${task._id}`)).status()).toBe(404);

    await userA.dispose();
    await userB.dispose();
  });

  test('logout clears the session', async ({ request }) => {
    await register(request);
    expect((await request.get('/api/auth/me')).status()).toBe(200);

    await request.post('/api/auth/logout');
    expect((await request.get('/api/auth/me')).status()).toBe(401);
  });

  test('rejects invalid credentials and duplicate emails', async ({ request }) => {
    const email = uniqueEmail();
    await request.post('/api/auth/register', {
      data: { name: 'Dup', email, password: 'secret123' },
    });

    const duplicate = await request.post('/api/auth/register', {
      data: { name: 'Dup', email, password: 'secret123' },
    });
    expect(duplicate.status()).toBe(409);

    const wrong = await request.post('/api/auth/login', { data: { email, password: 'nope1234' } });
    expect(wrong.status()).toBe(401);
  });
});
