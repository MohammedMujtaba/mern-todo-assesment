# MERN Todo App

A to-do list app built with MongoDB, Express, React and Node. Tasks are split into Personal and Professional categories, and each user only sees their own tasks (JWT login).

## Features

- Register / login with JWT, tasks are per user
- Add, edit, delete tasks
- Mark tasks completed or pending
- Clear all completed tasks
- Personal / Professional categories with filter tabs
- Search by title, filter by status
- Optional due date, overdue tasks are highlighted
- Sort by newest, oldest, due date, A-Z or your own order
- Drag and drop to reorder (when sort is "My order")
- Stats at the top (total, pending, completed, overdue, progress)
- Delete animation, loading skeletons, error messages
- Responsive for mobile, tablet and desktop

## Tech

- **Frontend:** React 18 (Vite), Axios, plain CSS
- **Backend:** Node.js, Express, Mongoose, Joi, JWT, bcrypt
- **Database:** MongoDB

## Project structure

```
mern-todo/
├── client/              React app
│   └── src/
│       ├── api/         axios instance + api calls
│       ├── components/  UI components
│       ├── context/     auth context
│       ├── hooks/       useTasks, useDebounce
│       └── pages/       AuthPage, TasksPage
└── server/              Express API
    └── src/
        ├── config/      db connection
        ├── controllers/ handle req / res only
        ├── services/    business logic + database queries
        ├── validators/  joi schemas for request validation
        ├── middleware/  auth, validation, error handler
        ├── models/      User, Task
        ├── routes/
        └── utils/
```

## Getting started

You need Node.js 18+ and MongoDB, either running locally or a MongoDB Atlas connection string.

### 1. Clone

```bash
git clone https://github.com/MohammedMujtaba/mern-todo.git
cd mern-todo
```

### 2. Backend

```bash
cd server
npm install
cp .env.example .env
```

Open `.env` and set `MONGO_URI` and `JWT_SECRET`, then run:

```bash
npm run dev
```

The API runs on http://localhost:5001.

### 3. Frontend

In a new terminal:

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173. Vite proxies `/api` requests to the backend, so you don't need to set anything for local dev. If the API is hosted somewhere else, copy `client/.env.example` to `client/.env` and set `VITE_API_URL`.

> I used port 5001 instead of 5000 because on macOS port 5000 is taken by AirPlay.

## Environment variables

**server/.env**

| Name | Description |
| --- | --- |
| `PORT` | API port (default 5001) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | secret used to sign tokens |
| `JWT_EXPIRES_IN` | token lifetime, e.g. `7d` |
| `CLIENT_URL` | frontend URL allowed by CORS |

**client/.env**

| Name | Description |
| --- | --- |
| `VITE_API_URL` | backend URL, leave empty in dev |

## API

All `/api/tasks` routes need an `Authorization: Bearer <token>` header.

### Auth

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/auth/register` | create account `{ name, email, password }` |
| POST | `/api/auth/login` | login `{ email, password }` |
| GET | `/api/auth/me` | current user |

### Tasks

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/tasks` | create task |
| GET | `/api/tasks` | get all tasks |
| GET | `/api/tasks/:id` | get one task |
| PUT | `/api/tasks/:id` | update task |
| PATCH | `/api/tasks/:id/toggle` | toggle completed / pending |
| DELETE | `/api/tasks/:id` | delete task |
| DELETE | `/api/tasks/completed` | delete all completed tasks |
| PATCH | `/api/tasks/reorder` | save drag and drop order `{ ids: [] }` |
| GET | `/api/tasks/stats` | counts for the dashboard |

`GET /api/tasks` query params (all optional):

- `category` - `Personal` or `Professional`
- `status` - `pending` or `completed`
- `search` - text to match in the title
- `sort` - `manual` (default), `newest`, `oldest`, `dueDate`, `title`

Example task body:

```json
{
  "title": "Finish the report",
  "category": "Professional",
  "dueDate": "2027-01-10"
}
```

Requests are validated with Joi before they reach the controller (body, query params and ids). Mongoose validation is still there as a second check at the database level.

Errors come back as `{ "message": "..." }` with a proper status code (400 validation, 401 auth, 404 not found, etc).

## Task model

| Field | Type | Notes |
| --- | --- | --- |
| title | String | required, max 200 chars |
| category | String | `Personal` or `Professional` |
| completed | Boolean | default false |
| dueDate | Date | optional |
| position | Number | used for manual ordering |
| user | ObjectId | owner of the task |
| createdAt / updatedAt | Date | added by Mongoose timestamps |

## Notes

- Drag and drop uses the native HTML5 drag API, so it works on desktop browsers. It's turned off while searching or when another sort is selected, since the order wouldn't make sense there.
