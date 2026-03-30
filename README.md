# Todo kanban board

Simple task board app with next js 16

## Main features

- four columns backlog in progress review done
- create task
- edit task
- delete task
- view task info
- drag task between columns
- search task by title or details
- load more tasks in each column

## Tech stack

- next js app router
- react
- material ui
- react query
- zustand
- react hook form
- zod
- axios
- json server

## Folder map

- app for routes and ui
- app \_components kanban for board ui parts
- app \_hooks for hooks
- handlers for helpers
- services for api calls
- stores for app state
- interfaces for interfaces
- types for shared types

## Run local project

### install packages

`npm install`

### start app and api

`npm run dev`

app url `http://localhost:3000`
api url `http://localhost:4000`

### start only api

`npm run mock-api`

api endpoint `http://localhost:4000/tasks`

### start only app

`npm run dev:app`

## Env key

set this key in env file

`NEXT_PUBLIC_TASKS_API_BASE_URL=http://localhost:4000`

## Scripts

- `npm run dev`
- `npm run dev:app`
- `npm run dev:api`
- `npm run build`
- `npm run start`
- `npm run start:with-mock`
- `npm run lint`
- `npm run typecheck`
- `npm run mock-api`
