
# Tasks — Next.js (App Router) + In-Memory API

Tiny task app that meets the assignment spec:
- Create task (title required, optional description)
- List tasks
- Filter All/Active/Completed
- Search across title/description (case-insensitive)
- Toggle done/undone
- Delete task
- Clear errors near the relevant UI
- State preserved via URL query params (`status`, `q`)
- Friendly server-side validation (mirrored client-side)

## Run locally

```bash
npm install
npm run dev
# open http://localhost:3000
```

## API (behavior-focused)

- `GET /api/tasks?status=all|active|completed&q=...` → `{ data: Task[] }`
- `POST /api/tasks` with `{ title, description? }` → 201 on success, 400 on validation error
- `PATCH /api/tasks/:id` with any subset of `{ title?, description?, done? }` → 200 or 404
- `DELETE /api/tasks/:id` → 204 or 404

**HTTP semantics**: Uses `200/201/204`, `400` for validation, `404` for not found.

**Storage**: In-memory for the Node.js process lifetime.

## Trade-offs
- In-memory only (per spec). No persistence beyond process lifetime.
- Single-page UI to move fast; minimal dependencies (Tailwind + zustand for toasts).
- Client filtering/search also supported by server for resilience.

## What I'd improve next
- Persist to local file (Node `fs`) behind a simple adapter.
- Unit test one API path (e.g., POST validation) with Jest/Vitest + supertest.
- Inline edit of title/description and bulk actions.
- Better empty/loading skeletons and animations.
- i18n + more robust a11y audits.

## Project structure

```
app/
  api/
    tasks/
      [id]/route.js
      route.js
      store.js
      validate.js
  globals.css
  layout.js
  page.jsx
postcss.config.js
tailwind.config.js
next.config.js
package.json
```

---

© Built 2025-09-02
