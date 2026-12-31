# MERN Todo App

A to-do list app built with MongoDB, Express, React and Node. Tasks are split into Personal and Professional categories, and every user only sees their own tasks.

## Features

- Register / login with JWT (stored in an httpOnly cookie)
- Personal and Professional tabs
- Add, edit and delete tasks
- Mark tasks as completed or pending
- Clear all completed tasks
- Optional due date, overdue tasks are highlighted
- Search, filter by status and sort (newest, oldest, due date, A-Z, custom order)
- Drag and drop to reorder tasks (mouse, touch and keyboard), saved to the database
- Task stats with progress bar
- Smooth delete animation, loading skeletons and error messages
- Responsive on mobile, tablet and desktop

## Tech Stack

- **Frontend:** React 18, Vite, Material UI, Tailwind CSS, Axios, dnd-kit
- **Backend:** Node.js, Express, Mongoose, Joi, JWT, bcrypt
- **Database:** MongoDB

## Project Structure

```
mern-todo/
├── client/
│   ├── e2e/                Playwright tests
│   └── src/
│       ├── components/     UI components
│       ├── context/        AuthContext
│       ├── hooks/          useTasks, useDebounce
│       ├── pages/          AuthPage, DashboardPage
│       ├── services/       axios instance and API calls
│       ├── utils/          date and validation helpers
│       └── theme.js        MUI theme and colors
└── server/
    └── src/
        ├── config/         database connection
        ├── middlewares/    auth, validation, error handling
        ├── modules/
        │   ├── auth/       user model, routes, controller, service, validation
        │   └── tasks/      task model, routes, controller, service, validation
        ├── utils/          ApiError, catchAsync
        ├── app.js
        └── server.js
```

Each module keeps its own routes, controller, service, model and validation. Controllers only handle the request and response, services hold the business logic and database queries.

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB running locally, or a MongoDB Atlas connection string

### 1. Clone the repo

```bash
git clone https://github.com/MohammedMujtaba/mern-todo-assesment.git
cd mern-todo-assesment
```

### 2. Run the backend

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

Update `MONGO_URI` and `JWT_SECRET` in `.env` before starting. The API runs on http://localhost:5001.

### 3. Run the frontend

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173. In development Vite proxies `/api` to the backend, so no extra config is needed.

> Port 5001 is used because port 5000 is taken by AirPlay on macOS.

## Drag and Drop

Use the handle on the left of a task to drag it. The order is saved, so it stays the same after a refresh. Drag and drop is available when sorting by **My order** and the search box is empty.

## Testing

End-to-end tests are written with [Playwright](https://playwright.dev) and cover the REST API, authentication, all task features, drag and drop, error handling and the layout on desktop, tablet and mobile.

```bash
cd client
npx playwright install chromium
npm run test:e2e
```

MongoDB must be running. Playwright starts its own API on port 5055 with a separate `todo_e2e` database and its own client on port 5174, so it does not touch your dev data. Run `npx playwright show-report` to see the HTML report.

## Environment Variables

### server/.env

| Variable | Description |
| --- | --- |
| `PORT` | API port, default `5001` |
| `NODE_ENV` | `development` or `production` |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | secret used to sign tokens |
| `CLIENT_URL` | frontend URL allowed by CORS |

### client/.env

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | backend URL, leave empty in development |

## API

The token is sent in an httpOnly cookie, so all `/api/tasks` routes just need the user to be logged in.

### Auth

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/auth/register` | create an account |
| POST | `/api/auth/login` | log in |
| POST | `/api/auth/logout` | log out |
| GET | `/api/auth/me` | get the logged in user |

### Tasks

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/tasks` | create a task |
| GET | `/api/tasks` | get all tasks |
| GET | `/api/tasks/:id` | get a single task |
| PUT | `/api/tasks/:id` | update a task |
| PATCH | `/api/tasks/:id/toggle` | toggle completed / pending |
| DELETE | `/api/tasks/:id` | delete a task |
| DELETE | `/api/tasks/completed` | delete all completed tasks, or only one category with `?category=` |
| PATCH | `/api/tasks/reorder` | save the drag and drop order |
| GET | `/api/tasks/stats` | task counts |

`GET /api/tasks` supports these optional query params:

| Param | Values |
| --- | --- |
| `category` | `Personal`, `Professional` |
| `status` | `all`, `pending`, `completed` |
| `search` | any text |
| `sort` | `custom`, `newest`, `oldest`, `dueDate`, `title` |

Example request body:

```json
{
  "title": "Finish the report",
  "category": "Professional",
  "dueDate": "2027-01-10"
}
```

Requests are validated with Joi. Errors are returned as `{ "message": "..." }` with the right status code.

## Task Schema

| Field | Type | Notes |
| --- | --- | --- |
| `title` | String | required, max 200 characters |
| `category` | String | `Personal` or `Professional` |
| `isCompleted` | Boolean | default `false` |
| `dueDate` | Date | optional |
| `order` | Number | used for custom ordering |
| `user` | ObjectId | owner of the task |
| `createdAt` / `updatedAt` | Date | added by Mongoose |
