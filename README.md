# Tasks – Day 1 (json-server + Express REST API)

Simple Tasks CRUD. `json-server` is the database (`db.json`), and a small Express service exposes the REST API on top of it.

| Part | Port | Role |
|------|------|------|
| json-db (json-server) | 4000 | Database, `json-db/db.json` (`tasks`) |
| tasks-service (Express) | 4002 | Tasks REST API |

## Run
```bash
# terminal 1
cd json-db 

npx json-server --watch .\db.json --port 3000
# terminal 2
cd tasks-service 

node server.js
```

## Flow
```
Client (Postman) -> tasks-service :4002 -> json-server :4000 -> db.json
```
1. Hit json-server directly (`/tasks`) to see the free CRUD it gives you.
2. Hit tasks-service (`/api/tasks`) which adds validation, defaults, timestamps and 404 handling.

## Task shape
```json
{ "id": 1, "title": "...", "description": "...", "status": "TODO | IN_PROGRESS | DONE", "priority": "LOW | MEDIUM | HIGH", "createdAt": "...", "updatedAt": "..." }
```

## API (tasks-service)
| Method | URL | Notes |
|--------|-----|-------|
| GET | `/api/tasks` | optional `?status=TODO` |
| GET | `/api/tasks/:id` | 404 if missing |
| POST | `/api/tasks` | `title` required, status defaults `TODO`, priority `MEDIUM` |
| PUT | `/api/tasks/:id` | `title` required |
| DELETE | `/api/tasks/:id` | |

Ready-made requests are in `api-tests.http` (VS Code REST Client) — or copy them into Postman.

## Layers (why Day 2 is easy)
`routes -> controller -> repository`. Only `repositories/taskRepository.js` talks to json-server. On Day 2 you replace that one file with Mongoose and the routes/controller stay unchanged.

## Reset data
Stop json-server and restore `db.json` to the 3 sample tasks (or `{ "tasks": [] }`).
