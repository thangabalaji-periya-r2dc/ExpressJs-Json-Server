# Build Guide: Tasks REST API from Scratch (json-server + Express)

This guide builds the `tasks-json-poc` project from an empty folder. It covers every command, every file, and what each line of code does.

## Table of Contents

1. [What we are building](#1-what-we-are-building)
2. [Prerequisites](#2-prerequisites)
3. [Create the project folder](#3-create-the-project-folder)
4. [Part A: json-db (the database)](#4-part-a-json-db-the-database)
5. [Part B: tasks-service (the Express API)](#5-part-b-tasks-service-the-express-api)
6. [Run both servers](#6-run-both-servers)
7. [Test the API](#7-test-the-api)
8. [How a request flows through the code](#8-how-a-request-flows-through-the-code)
9. [Common problems](#9-common-problems)
10. [Reset the data](#10-reset-the-data)

---

## 1. What we are building

A Tasks CRUD (Create, Read, Update, Delete) API made of two separate Node.js programs:

| Part | Folder | Port | Role |
|------|--------|------|------|
| json-server | `json-db` | 4000 | Fake database. It turns `db.json` into a REST API with no code. |
| Express service | `tasks-service` | 4002 | The real API. It adds validation, default values, timestamps and 404 handling. |

Request flow:

```
Client (Postman / browser) -> tasks-service :4002 -> json-server :4000 -> db.json
```

Why two programs? In a later step you can replace json-server with MongoDB. Only one file (the repository) has to change. The routes and controller stay the same.

### Final folder structure

```
tasks-json-poc/
├── api-tests.http
├── README.md
├── BUILD-GUIDE.md
├── json-db/
│   ├── db.json
│   └── package.json
└── tasks-service/
    ├── .env
    ├── package.json
    ├── server.js
    └── src/
        ├── app.js
        ├── config/
        │   └── db.js
        ├── controllers/
        │   └── taskController.js
        ├── repositories/
        │   └── taskRepository.js
        └── routes/
            └── taskRoutes.js
```

---

## 2. Prerequisites

- Node.js 18.11 or newer (the `dev` script uses `node --watch`, which needs it). Check with:

```powershell
node -v
npm -v
```

- A REST client: Postman, or the VS Code extension "REST Client" (to run `api-tests.http`).

---

## 3. Create the project folder

```powershell
mkdir tasks-json-poc
cd tasks-json-poc
mkdir json-db
mkdir tasks-service
```

Each part gets its own folder and its own `package.json`. That keeps the database and the API as independent programs with independent dependencies.

---

## 4. Part A: json-db (the database)

### 4.1 Initialize npm

```powershell
cd json-db
npm init -y
```

`npm init -y` creates a `package.json` with default answers. It records the project name, version, scripts and dependencies.

### 4.2 Install json-server

```powershell
npm install json-server@0.17.4
```

We pin version `0.17.4` on purpose. Newer json-server versions (1.x) changed the command-line flags and some behavior, so this guide would not match. `npm install` also creates `node_modules/` and `package-lock.json`.

### 4.3 Add the start script

Edit `json-db/package.json` so it looks like this:

```json
{
  "name": "json-db",
  "version": "1.0.0",
  "scripts": { "start": "json-server --watch db.json --port 4000 --host 127.0.0.1" },
  "dependencies": { "json-server": "0.17.4" }
}
```

Explanation of the start script:

| Part | Meaning |
|------|---------|
| `json-server` | Runs the json-server CLI that was installed in `node_modules`. |
| `--watch db.json` | Serves `db.json` and reloads when the file changes. |
| `--port 4000` | Listens on port 4000. |
| `--host 127.0.0.1` | Binds to the local machine only, so other computers cannot reach it. |

Because the script is named `start`, you run it with `npm start`.

### 4.4 Create the data file

Create `json-db/db.json`:

```json
{
  "tasks": [
    {
      "id": 1,
      "title": "Set up json-server",
      "description": "Install json-server and start it on port 4000",
      "status": "DONE",
      "priority": "HIGH",
      "createdAt": "2026-11-29T09:00:00.000Z",
      "updatedAt": "2026-11-29T09:30:00.000Z"
    },
    {
      "id": 2,
      "title": "Build tasks REST API",
      "description": "Express service with CRUD endpoints on top of json-server",
      "status": "IN_PROGRESS",
      "priority": "MEDIUM",
      "createdAt": "2026-11-29T09:45:00.000Z",
      "updatedAt": "2026-11-29T10:00:00.000Z"
    },
    {
      "id": 3,
      "title": "Test with Postman",
      "description": "Verify create, read, update and delete",
      "status": "TODO",
      "priority": "LOW",
      "createdAt": "2026-11-29T10:15:00.000Z",
      "updatedAt": "2026-11-29T10:15:00.000Z"
    }
  ]
}
```

Explanation:

- Each top-level key (`tasks`) becomes a REST resource. json-server automatically creates `/tasks`.
- Each task has an `id`. json-server uses it to find a record and assigns the next number when you create one.
- `status` is one of `TODO`, `IN_PROGRESS`, `DONE`. `priority` is one of `LOW`, `MEDIUM`, `HIGH`. json-server does not enforce these values. Our Express service does.
- `createdAt` and `updatedAt` are ISO date strings (`new Date().toISOString()` format).

### 4.5 Start and check json-server

```powershell
npx json-server --watch db.json --port 3000
```

Open `http://localhost:4000/tasks` in a browser. You should see the three tasks as JSON.

Routes json-server gives you for free:

| Method | URL | What it does |
|--------|-----|--------------|
| GET | `/tasks` | List all tasks |
| GET | `/tasks/1` | Get task with id 1 |
| GET | `/tasks?status=TODO` | Filter by field value |
| GET | `/tasks?_sort=createdAt&_order=desc` | Sort |
| POST | `/tasks` | Create a task |
| PATCH | `/tasks/1` | Change some fields |
| PUT | `/tasks/1` | Replace the whole task |
| DELETE | `/tasks/1` | Delete a task |
| GET | `/db` | The whole database (used later as a health check) |

Leave this terminal running and open a new terminal for Part B.

---

## 5. Part B: tasks-service (the Express API)

### 5.1 Initialize npm

```powershell
cd tasks-service
npm init -y
```

### 5.2 Install the packages

```powershell
npm install express cors dotenv axios
```

| Package | Why we need it |
|---------|----------------|
| `express` | The web framework. It handles routes, requests and responses. |
| `cors` | Adds the headers that let a browser app on another origin (for example a React app on port 5173) call this API. |
| `dotenv` | Loads variables from the `.env` file into `process.env`. |
| `axios` | HTTP client. The service uses it to call json-server. |

### 5.3 Set up `package.json`

Edit `tasks-service/package.json`:

```json
{
  "name": "tasks-service",
  "version": "1.0.0",
  "main": "server.js",
  "scripts": { "start": "node server.js", "dev": "node --watch server.js" },
  "dependencies": {
    "axios": "^1.7.2",
    "cors": "^2.8.5",
    "dotenv": "^16.4.5",
    "express": "^4.19.2"
  }
}
```

| Field | Meaning |
|-------|---------|
| `main` | Entry file of the program: `server.js`. |
| `npm start` | Runs `node server.js` once. |
| `npm run dev` | Runs `node --watch server.js`, which restarts the server whenever a file changes. Use this while developing. |
| `^4.19.2` | The caret allows minor and patch upgrades (4.x.x) but not a new major version. |

The version numbers you see after `npm install` may be newer than these. That is fine.

### 5.4 Create the folder structure

Run this inside `tasks-service`:

```powershell
mkdir src
mkdir src\config, src\controllers, src\repositories, src\routes
New-Item .env, server.js, src\app.js, src\config\db.js, src\repositories\taskRepository.js, src\controllers\taskController.js, src\routes\taskRoutes.js -ItemType File
```

Why these folders? Each one has a single job (layered architecture):

| Folder / file | Job |
|---------------|-----|
| `server.js` | Starts the program: loads env, waits for the database, opens the port. |
| `src/app.js` | Builds the Express app (middleware and routes). It does not open a port. |
| `src/config/db.js` | Creates the connection (HTTP client) to json-server. |
| `src/routes/` | Maps a URL and HTTP method to a controller function. |
| `src/controllers/` | Reads the request, validates it, sends the response. |
| `src/repositories/` | The only code that talks to the database. |

### 5.5 `.env` file

```env
PORT=4002
DB_URL=http://127.0.0.1:4000
CLIENT_URL=http://localhost:5173
```

| Variable | Meaning |
|----------|---------|
| `PORT` | Port where the Express API listens. |
| `DB_URL` | Base URL of json-server. |
| `CLIENT_URL` | The one frontend origin that CORS allows. |

Keeping these in `.env` means you can change ports or URLs without editing code. If this project goes into Git, add `.env` to `.gitignore` (it normally holds secrets, even though this one does not).

### 5.6 `src/config/db.js` (database connection)

```js
const axios = require('axios');

// json-server is the database
const db = axios.create({
  baseURL: process.env.DB_URL
});

// Wait until json-server is reachable
const connectDB = async (retries = 20) => {
  for (let i = 0; i < retries; i++) {
    try {
      await db.get('/db');
      console.log('json-server connected');
      return;
    } catch (error) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
  throw new Error(`json-server not reachable at ${process.env.DB_URL}`);
};

module.exports = { db, connectDB };
```

Code explanation:

- `axios.create({ baseURL })` makes a pre-configured HTTP client. After this, `db.get('/tasks')` really calls `http://127.0.0.1:4000/tasks`. Every file that needs the database imports this one client.
- `connectDB` is a health check. json-server has no "connect" step, so we call `GET /db` and see whether it answers.
- The `for` loop tries up to 20 times. On failure, the `catch` block waits 1 second (`setTimeout` wrapped in a Promise so `await` can pause on it) and tries again. This lets you start both servers in any order.
- If all 20 attempts fail, it throws an error. `server.js` catches that and stops the process.
- `module.exports = { db, connectDB }` exposes both to other files.

### 5.7 `src/repositories/taskRepository.js` (data access)

```js
const { db } = require('../config/db');

const now = () => new Date().toISOString();

exports.findAll = async (status) => {
  const params = { _sort: 'createdAt', _order: 'desc' };
  if (status) {
    params.status = status;
  }
  const { data } = await db.get('/tasks', { params });
  return data;
};

exports.findById = async (id) => {
  try {
    const { data } = await db.get(`/tasks/${id}`);
    return data;
  } catch (error) {
    if (error.response && error.response.status === 404) {
      return null;
    }
    throw error;
  }
};

exports.create = async (task) => {
  const { data } = await db.post('/tasks', {
    ...task,
    createdAt: now(),
    updatedAt: now()
  });
  return data;
};

exports.update = async (id, changes) => {
  const { data } = await db.patch(`/tasks/${id}`, {
    ...changes,
    updatedAt: now()
  });
  return data;
};

exports.remove = async (id) => {
  await db.delete(`/tasks/${id}`);
};
```

This file is the only place that knows json-server exists. Each function maps to one database operation.

| Function | json-server call | Explanation |
|----------|------------------|-------------|
| `now()` | none | Helper returning the current time as an ISO string. |
| `findAll(status)` | `GET /tasks?_sort=createdAt&_order=desc` | Returns newest tasks first. If `status` is given, `params.status` adds `&status=TODO` (or whichever value). Axios turns the `params` object into the query string. |
| `findById(id)` | `GET /tasks/:id` | Returns the task. If json-server answers 404, it returns `null` so the controller can decide what to do. Any other error is re-thrown. |
| `create(task)` | `POST /tasks` | Spreads the fields (`...task`) and adds `createdAt` and `updatedAt`. json-server assigns the `id` and returns the saved task. |
| `update(id, changes)` | `PATCH /tasks/:id` | Changes only the given fields and refreshes `updatedAt`. |
| `remove(id)` | `DELETE /tasks/:id` | Deletes the task. Nothing is returned. |

Notes:

- `const { data } = await ...` pulls the response body out of the axios response object. Axios puts the body in `.data`.
- `exports.name = ...` attaches each function to the module, so the controller can call `taskRepository.findAll()`.

### 5.8 `src/controllers/taskController.js` (business logic)

```js
const taskRepository = require('../repositories/taskRepository');

const STATUSES = ['TODO', 'IN_PROGRESS', 'DONE'];
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];

exports.getTasks = async (req, res) => {
  try {
    const tasks = await taskRepository.findAll(req.query.status);
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getTask = async (req, res) => {
  try {
    const task = await taskRepository.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createTask = async (req, res) => {
  try {
    const { title, description, status, priority } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Title is required' });
    }
    const task = await taskRepository.create({
      title: title.trim(),
      description: description || '',
      status: STATUSES.includes(status) ? status : 'TODO',
      priority: PRIORITIES.includes(priority) ? priority : 'MEDIUM'
    });
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const task = await taskRepository.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    const { title, description, status, priority } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Title is required' });
    }
    if (status && !STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    if (priority && !PRIORITIES.includes(priority)) {
      return res.status(400).json({ message: 'Invalid priority' });
    }
    const updated = await taskRepository.update(task.id, {
      title: title.trim(),
      description: description !== undefined ? description : task.description,
      status: status || task.status,
      priority: priority || task.priority
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const task = await taskRepository.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    await taskRepository.remove(task.id);
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
```

General points:

- Every controller function has the signature `(req, res)`. `req` holds what the client sent. `res` is how you answer.
- `req.query` holds URL query values (`?status=TODO`). `req.params` holds path values (`/:id`). `req.body` holds the JSON body (filled by `express.json()` in `app.js`).
- `STATUSES` and `PRIORITIES` are the allowed values, defined once at the top.
- Each function wraps its work in `try/catch`. If something unexpected fails (for example json-server is down), the client gets a `500` with the error message instead of a hanging request.
- `return res.status(...)...` uses `return` so the function stops after sending the response. Sending twice would crash with "headers already sent".

Function by function:

| Function | Behavior |
|----------|----------|
| `getTasks` | Reads the optional `status` query and returns the list with `200`. |
| `getTask` | Looks up one task. Returns `404 Task not found` when the repository gives `null`. |
| `createTask` | Requires a non-empty `title` (`400` otherwise). The title is trimmed. `description` defaults to `''`. An invalid or missing `status` becomes `TODO`, and an invalid or missing `priority` becomes `MEDIUM`. Returns `201 Created` with the new task. |
| `updateTask` | Checks the task exists (`404`), then validates `title` (required), `status` and `priority` (if sent they must be in the allowed lists, else `400`). Fields that were not sent keep their old values (`status \|\| task.status`). Returns the updated task. |
| `deleteTask` | Checks the task exists (`404`), deletes it, returns `{ "message": "Deleted" }`. |

Note the difference between create and update: on create, an invalid status silently falls back to the default. On update, an invalid status is rejected with `400`.

### 5.9 `src/routes/taskRoutes.js` (URL mapping)

```js
const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');

router.get('/', taskController.getTasks);
router.get('/:id', taskController.getTask);
router.post('/', taskController.createTask);
router.put('/:id', taskController.updateTask);
router.delete('/:id', taskController.deleteTask);

module.exports = router;
```

Explanation:

- `express.Router()` creates a mini app that only holds routes.
- `router.get('/', fn)` means "when a GET arrives at the router's root, run `fn`".
- `/:id` is a route parameter. For `/5`, `req.params.id` is `'5'`.
- The router has no `/api/tasks` prefix here. `app.js` adds the prefix when it mounts the router, so the paths are written only once.

Resulting API:

| Method | URL | Controller |
|--------|-----|------------|
| GET | `/api/tasks` | `getTasks` |
| GET | `/api/tasks/:id` | `getTask` |
| POST | `/api/tasks` | `createTask` |
| PUT | `/api/tasks/:id` | `updateTask` |
| DELETE | `/api/tasks/:id` | `deleteTask` |

### 5.10 `src/app.js` (the Express app)

```js
const express = require('express');
const cors = require('cors');
const taskRoutes = require('./routes/taskRoutes');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());
app.use('/api/tasks', taskRoutes);

module.exports = app;
```

Explanation:

- `express()` creates the application.
- `app.use(cors({ origin: process.env.CLIENT_URL }))` allows browser requests only from the frontend origin in `.env`. Tools like Postman are not affected by CORS.
- `app.use(express.json())` parses JSON request bodies into `req.body`. Without it, `req.body` is `undefined` and every POST or PUT would fail.
- `app.use('/api/tasks', taskRoutes)` mounts the router under `/api/tasks`.
- Order matters. Middleware (`cors`, `json`) must come before the routes so it runs first.
- The file exports `app` without calling `listen`. Keeping "build the app" and "start the server" separate makes the app easy to test later.

### 5.11 `server.js` (entry point)

```js
require('dotenv').config();
const app = require('./src/app');
const { connectDB } = require('./src/config/db');

const startServer = async () => {
  try {
    await connectDB();
    app.listen(process.env.PORT, () => {
      console.log(`tasks-service running on ${process.env.PORT}`);
    });
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

startServer();
```

Explanation:

- `require('dotenv').config()` must be the first line. `app.js` and `db.js` read `process.env.CLIENT_URL` and `process.env.DB_URL` at the moment they are loaded. If `.env` were loaded after them, those values would be `undefined`.
- `startServer` first waits for `connectDB()`. Only when json-server answers does it call `app.listen`, so the API never accepts requests it cannot serve.
- `app.listen(process.env.PORT, callback)` opens the port and runs the callback once it is listening.
- On failure, the error is printed and `process.exit(1)` ends the program with a non-zero code, which tells tools and scripts that it failed.

---

## 6. Run both servers

Use two terminals, one for each program.

Terminal 1 (database):

```powershell
cd json-db
npm install
npm start
```

Terminal 2 (API):

```powershell
cd tasks-service
npm install
npm start
```

For development, use `npm run dev` in terminal 2 so the API restarts on file changes.

Expected output in terminal 2:

```
json-server connected
tasks-service running on 4002
```

`npm install` is only needed the first time, or after cloning the project. It reads `package.json` and recreates `node_modules`.

---

## 7. Test the API

Create `api-tests.http` in the project root. With the VS Code REST Client extension, click "Send Request" above each request. In Postman, copy the method, URL and body.

```http
### ---------- Step 1: json-server directly (port 4000) ----------

### List tasks
GET http://localhost:4000/tasks

### Get one
GET http://localhost:4000/tasks/1

### Filter by status
GET http://localhost:4000/tasks?status=TODO

### Create
POST http://localhost:4000/tasks
Content-Type: application/json

{ "title": "Direct create", "status": "TODO", "priority": "LOW" }

### Update (PATCH)
PATCH http://localhost:4000/tasks/1
Content-Type: application/json

{ "status": "DONE" }

### Delete
DELETE http://localhost:4000/tasks/4

### ---------- Step 2: tasks-service REST API (port 4002) ----------

### List tasks
GET http://localhost:4002/api/tasks

### Filter by status
GET http://localhost:4002/api/tasks?status=IN_PROGRESS

### Get one
GET http://localhost:4002/api/tasks/1

### Create
POST http://localhost:4002/api/tasks
Content-Type: application/json

{ "title": "Write README", "description": "Day 1 notes", "priority": "HIGH" }

### Update
PUT http://localhost:4002/api/tasks/2
Content-Type: application/json

{ "title": "Build tasks REST API", "status": "DONE", "priority": "MEDIUM" }

### Delete
DELETE http://localhost:4002/api/tasks/3

### Validation error (400)
POST http://localhost:4002/api/tasks
Content-Type: application/json

{ "title": "" }
```

Each request is separated by a line starting with `###`. A blank line separates the headers from the JSON body.

Expected results from the service on port 4002:

| Request | Expected status | Expected body |
|---------|-----------------|---------------|
| `GET /api/tasks` | 200 | Array of tasks, newest first |
| `GET /api/tasks/1` | 200 | The task with id 1 |
| `GET /api/tasks/999` | 404 | `{ "message": "Task not found" }` |
| `POST /api/tasks` with a title | 201 | The new task, with `id`, `createdAt`, `updatedAt` |
| `POST /api/tasks` with `"title": ""` | 400 | `{ "message": "Title is required" }` |
| `PUT /api/tasks/2` with a valid body | 200 | The updated task |
| `PUT /api/tasks/2` with `"status": "WRONG"` | 400 | `{ "message": "Invalid status" }` |
| `DELETE /api/tasks/3` | 200 | `{ "message": "Deleted" }` |

Compare port 4000 with port 4002. json-server accepts a task without validation and without timestamps. The Express service adds the rules.

---

## 8. How a request flows through the code

Example: `POST http://localhost:4002/api/tasks` with `{ "title": "Write README", "priority": "HIGH" }`.

1. `app.js`: `cors` checks the origin, then `express.json()` turns the body into `req.body`.
2. `app.js`: the path starts with `/api/tasks`, so the request goes to `taskRoutes`.
3. `taskRoutes.js`: method POST with path `/` matches `taskController.createTask`.
4. `taskController.js`: checks the title, trims it, applies defaults (`description: ''`, `status: 'TODO'`), keeps `priority: 'HIGH'`.
5. `taskRepository.js`: adds `createdAt` and `updatedAt`, sends `POST /tasks` to json-server through the axios client from `db.js`.
6. json-server: assigns an `id`, writes the new task into `db.json`, answers with the saved task.
7. `taskController.js`: sends `201` and the task as JSON to the client.

```
Request -> app.js (middleware) -> routes -> controller -> repository -> json-server -> db.json
                                                                                           |
Response <------------------------------------------------------------------------------- 
```

---

## 9. Common problems

| Problem | Cause and fix |
|---------|---------------|
| `json-server not reachable at ...` after 20 seconds | json-server is not running or `DB_URL` is wrong. Start `json-db` first and check `http://localhost:4000/tasks`. |
| `EADDRINUSE` (port already in use) | Another process uses port 4000 or 4002. Stop it or change the port in `package.json` (json-db) or `.env` (tasks-service). If you change 4000, change `DB_URL` too. |
| `req.body` is `undefined` or title is always "required" | `express.json()` is missing, or the request has no `Content-Type: application/json` header. |
| Browser shows a CORS error | `CLIENT_URL` in `.env` does not match the exact origin of your frontend (scheme, host and port). Restart the service after editing `.env`. |
| `process.env.PORT` is `undefined` | `dotenv.config()` is not the first line of `server.js`, or `.env` is not in the `tasks-service` folder. |
| `'json-server' is not recognized` | You ran `npm start` before `npm install` in `json-db`. |
| `node --watch` is not recognized as an option | Node is older than 18.11. Upgrade Node or use `npm start`. |

---

## 10. Reset the data

Stop json-server, then restore `json-db/db.json` to the three sample tasks from section 4.4, or to an empty list:

```json
{ "tasks": [] }
```

Start json-server again with `npm start`.
