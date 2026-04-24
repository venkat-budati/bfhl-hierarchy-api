<<<<<<< HEAD
# bfhl-hierarchy-api
=======
# SRM Full Stack Engineering Challenge

A production-ready Node.js + React solution for the SRM full stack challenge. The project includes:

- `POST /bfhl` with strict parsing, validation, duplicate detection, multi-parent handling, cycle detection, hierarchy building, and summary generation
- a polished single-page frontend that submits data to `/bfhl` and renders the response clearly
- CORS-enabled Express backend
- tests for the core parser and hierarchy engine
- deployment-friendly scripts for local development and platforms such as Render or Railway

## Tech stack

- Backend: Express + Node.js
- Frontend: React + Vite
- Tests: Node built-in test runner

## Project structure

```text
.
|-- client
|   |-- src
|   |-- index.html
|   `-- vite.config.js
|-- server
|   |-- src
|   |-- test
|   `-- .env.example
|-- package.json
`-- render.yaml
```

## Personalize response metadata

The challenge requires your own college details in the API response. Copy `server/.env.example` to `server/.env` and replace the placeholder values:

```bash
cp server/.env.example server/.env
```

Required values:

- `USER_FULL_NAME`
- `USER_DOB_DDMMYYYY`
- `COLLEGE_EMAIL`
- `COLLEGE_ROLL_NUMBER`

`user_id` is generated automatically from the full name and DOB as `fullname_ddmmyyyy`.

## Run locally

Install dependencies:

```bash
npm install
```

Start backend + frontend together:

```bash
npm run dev
```

Apps:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3001`

## API usage

Endpoint:

```http
POST /bfhl
Content-Type: application/json
```

Sample request:

```json
{
  "data": ["A->B", "A->C", "B->D"]
}
```

Sample success response shape:

```json
{
  "user_id": "your_name_01011990",
  "email_id": "your.name@srmist.edu.in",
  "college_roll_number": "RA0000000000000",
  "hierarchies": [
    {
      "root": "A",
      "tree": {
        "A": {
          "B": {
            "D": {}
          },
          "C": {}
        }
      },
      "depth": 3
    }
  ],
  "invalid_entries": [],
  "duplicate_edges": [],
  "summary": {
    "total_trees": 1,
    "total_cycles": 0,
    "largest_tree_root": "A"
  }
}
```

## Test the core logic

```bash
npm test
```

## Production build

```bash
npm run build
npm run start
```

When `client/dist` exists, the Express server serves the frontend build and the API from one deployment.

## Deployment notes

- Render/Railway: use the root `build` and `start` scripts
- Separate frontend deployment: set `VITE_API_BASE_URL` in the client environment
- CORS is enabled on the backend for split deployments

## Behavior notes

- Validation is strict: only `X->Y` where `X` and `Y` are single uppercase letters
- Whitespace is trimmed before validation
- Duplicate edges are tracked exactly once in `duplicate_edges`
- Multi-parent conflicts keep the first parent and silently ignore later parent edges
- Cyclic connected groups return `tree: {}` and `has_cycle: true`
- `largest_tree_root` falls back to an empty string when no valid tree exists
>>>>>>> 79ccbc7 (Exam completed)
