# Kanban Board

A task board with drag and drop, search and infinite scroll, built with Next.js 16 and TypeScript.

**[Open the live demo](https://mahmoud-todos-assessment.vercel.app)**. It needs no account: your changes are saved in your browser.

![Kanban board with Backlog and In Progress columns](docs/screenshot.webp)

## What it does

- Four columns: Backlog, In Progress, Review and Done.
- Create, edit, view and delete tasks, with form validation.
- Drag a task inside its column or to another one. The card moves at once, and goes back if the request fails.
- Search titles and details. The search waits 300 ms after you stop typing.
- Each column loads six tasks at a time as you scroll.

## How it is built

| Part | Where | Why |
|---|---|---|
| API calls | `services/tasks.service.ts` | Components never call the API directly |
| Server state | `app/_hooks` with TanStack Query | One cached, paginated query for each column |
| Moving a task | `app/_hooks/useMoveTask.ts` | Optimistic update with rollback |
| Drop position | `insertTaskAt` in `handlers/task.handlers.ts` | Pure function, covered by tests |
| Demo API | `lib/demoApi.ts` | Answers like json-server, but stores tasks in the browser |

Also used: Material UI, Zustand, React Hook Form and Zod.

## Run it

```bash
npm install
npm run dev
```

This starts the app on `http://localhost:3000` and a json-server API on `http://localhost:4000`. To use your own API, set `NEXT_PUBLIC_TASKS_API_BASE_URL`. A production build ignores a `localhost` address and uses the demo API.

```bash
npm test
npm run typecheck
npm run lint
```

## Limits

- There is no login and no real database.
- Dragging uses the browser's own drag and drop, so there is no keyboard alternative yet.
- Reordering a column sends one request for each task whose order changed.
- While a search is active, a dropped card takes its position from the visible results, not the full column.
