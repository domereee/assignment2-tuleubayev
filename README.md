# Assignment 2 — Books API (Express, MVC)

| | |
|---|---|
| Student | Tuleubayev Damir |
| Group | SE-2535 |
| Last digit of student ID | 1 |
| Variant | 1 — Books, `/api/books` |

The Books API from Assignment 1 rebuilt with Express 5 in an MVC-style structure. Logging, request IDs, validation and error handling are custom middleware; Express is the only dependency. Data is stored in `data/books.json`.

## Install and run

Requires Node.js 22+.

```bash
npm install
npm start        # node src/server.js
npm run dev      # node --watch src/server.js (restarts on changes)
```

The server listens on `process.env.PORT` or `3000`.

## Book fields

| Field | Type | Rules |
|---|---|---|
| `title` | string | **required**, non-empty |
| `author` | string | **required**, non-empty |
| `year` | integer | 1450 … current year |
| `isRead` | boolean | |
| `id`, `createdAt`, `updatedAt` | string | set by the server only |

Unknown fields are ignored and not saved.

## Endpoints

| Method | Path | Middleware | Success | Errors |
|---|---|---|---|---|
| GET | `/` | — | 200, API info | — |
| GET | `/api/books` | — | 200, list; optional `?author=<value>` | — |
| GET | `/api/books/:id` | — | 200 | 404 |
| POST | `/api/books` | validation | 201 + `Location` header | 400 |
| PUT | `/api/books/:id` | validation (all fields) | 200 | 400, 404 |
| PATCH | `/api/books/:id` | validation (fields sent) | 200 | 400, 404 |
| DELETE | `/api/books/:id` | — | 204, empty body | 404 |
| Unsupported | any path above | — | — | 405 + `Allow` header |
| Any | any other path | — | — | 404 |

The `author` filter is a case-insensitive exact match. Validation runs before the controller, so an invalid body returns 400 even when the id does not exist.

## Response format

- One record: `{ "data": { ... } }`
- A list: `{ "count": 2, "data": [ ... ] }`
- Validation error: `{ "error": { "status": 400, "message": "Validation failed", "details": ["title is required"] } }`
- Invalid JSON: `{ "error": { "status": 400, "message": "Invalid JSON in request body" } }`
- Server error: `{ "error": { "status": 500, "message": "Internal server error", "requestId": "a1b2c3d4-..." } }`

Every response has an `X-Request-Id` header. The first 8 characters of the ID appear in the log:

```
[2026-12-26T18:15:30.000Z] a1b2c3d4 POST /api/books 201 - 12ms
```

## Project structure

```
src/app.js         creates the app, registers middleware and routes in order
src/server.js      reads PORT and starts the app
src/routes/        method + path -> middleware and controller
src/controllers/   read req, call the model, choose the status code, send JSON
src/models/        data access with fs/promises and the validation rules
src/middleware/    requestId, logger, validate, methodNotAllowed, notFound, errorHandler
src/utils/         HttpError: an error that carries an HTTP status
data/books.json    stored records (5 samples)
postman/           Postman collection v2.1
```

## Architecture

Every request first passes through the global middleware in `app.js`: `requestId` gives it an ID, `logger` starts the timer, and `express.json()` parses the body into `req.body`. The router mounted at `/api/books` then matches the method and path, and for POST, PUT and PATCH it runs the `validate` middleware with the rules from the model. If the body is valid, the controller reads `req.params`, `req.query` or `req.body`, calls the model, and sends the JSON response with the right status code. Only the model works with `data/books.json`, and it knows nothing about `req` and `res`. Any error thrown on the way, including one from async code, goes to `errorHandler`, which is registered last and builds the error response.

## What Express replaced

1. **Routing.** In Assignment 1, `router.js` kept a table of regular expressions and compared the method and path by hand. Now `express.Router()` and `router.route()` do the matching.
2. **Route parameters.** The book id was a regular expression group; now it is `req.params.id`.
3. **Query string.** `new URL(...)` and `searchParams` are replaced by `req.query`.
4. **Body parsing.** `readBody()` collected chunks from the stream and `parseBody()` called `JSON.parse`; now `express.json()` fills `req.body`.
5. **JSON responses.** `sendJson()` with `res.writeHead()`, `JSON.stringify()` and `res.end()` is replaced by `res.status().json()`, which also sets `Content-Type`.
6. **Passing errors on.** The `try/catch` around the whole request in `server.js` is replaced by the error-handling middleware; Express 5 also forwards rejected promises to it.
