# TaskFlow — React + Vite CRUD frontend

A responsive task-management frontend that connects to your existing Express + MongoDB API.

## Features

- **Read:** list tasks and view summary counts.
- **Create:** add a task with title, description, status and priority.
- **Update:** edit task details, or quickly move a task through its statuses.
- **Delete:** remove a task after confirmation.
- Search tasks by title/description; filter by status; sort by newest, oldest or title.
- Responsive layout with loading, empty, success and error states.

## 1. Requirements

- Node.js 18.18+ (Node 20 LTS recommended)
- npm
- Your Express/Mongoose backend running

## 2. Configure the backend URL

Copy `.env.example` to `.env` and set `VITE_API_BASE_URL` to the full base URL of your task routes.

If your Express app mounts the router like this:

```js
app.use('/tasks', taskRoutes);
```

Use:

```env
VITE_API_BASE_URL=http://localhost:5000/tasks
```

If it mounts the router like this:

```js
app.use('/api/tasks', taskRoutes);
```

Use:

```env
VITE_API_BASE_URL=http://localhost:5000/api/tasks
```

The frontend calls these endpoints:

| Operation | Method | Endpoint |
|---|---|---|
| List tasks | GET | `/` |
| Get one task | GET | `/:id` |
| Create task | POST | `/` |
| Update task | PUT | `/:id` |
| Delete task | DELETE | `/:id` |

The list endpoint is fetched once and status filtering is performed in the browser. This works with the repository code supplied, where `findAll` currently does not apply the optional status argument.

## 3. Start the frontend

```bash
npm install
cp .env.example .env
# Edit .env if your API URL differs
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

Create a production build:

```bash
npm run build
npm run preview
```

## 4. Enable CORS in Express

If the frontend and API use different origins/ports, enable CORS in your backend:

```bash
npm install cors
```

In your Express entry file, before registering routes:

```js
const cors = require('cors');
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());
```

Then mount your routes, for example:

```js
app.use('/tasks', require('./routes/taskRoutes'));
```

Adjust the route file path to match your backend.

## 5. Expected task response

The UI supports Mongoose documents converted to plain objects with either `id` or `_id`, and expects the task fields:

```json
{
  "id": "675abc123456789012345678",
  "title": "Prepare project presentation",
  "description": "Prepare slides for the review",
  "status": "IN_PROGRESS",
  "priority": "HIGH",
  "createdAt": "2026-12-02T10:00:00.000Z",
  "updatedAt": "2026-12-02T10:00:00.000Z"
}
```

## Notes

- The frontend sends status values `TODO`, `IN_PROGRESS`, `DONE` and priority values `LOW`, `MEDIUM`, `HIGH`, matching your model.
- The update request sends all editable fields because the supplied controller requires a non-empty `title` on every update.
- The supplied controller's `getTasks` passes `req.query.status` to `findAll`, but the supplied repository currently ignores that argument. This frontend intentionally filters the loaded list client-side.
