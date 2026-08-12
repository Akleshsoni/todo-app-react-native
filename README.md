# To-Do App — React Native + Node.js + MongoDB

A full-stack To-Do list app built for the assignment brief: user registration/login,
task CRUD (title, description, date-time, deadline, priority), completion toggling,
and a bonus "smart sort" that blends deadline urgency with priority.

```
todo-app/
├── backend/     Node.js + Express + TypeScript + MongoDB API
└── frontend/    React Native CLI (TypeScript) Android app
```

## Features

- **Auth**: Register / log in with email + password. Passwords hashed with bcrypt,
  sessions handled with JWTs stored in AsyncStorage on the client.
- **Tasks**: Create, edit, delete, and mark tasks complete. Each task has a title,
  description, scheduled date-time, deadline, priority (low/medium/high), and category.
- **State management**: React Context (`AuthContext`) for auth state; local component
  state + optimistic updates for the task list.
- **Bonus — Smart Sort**: `GET /api/tasks?sortBy=smart` scores tasks using a weighted
  mix of *time remaining until deadline* and *priority*, so overdue/urgent high-priority
  tasks bubble to the top automatically. `deadline`, `priority`, and `createdAt` sort
  modes are also available and selectable from the UI.
- **Filtering**: All / Pending / Completed toggle on the task list.
- **UI**: Custom dark theme, priority badges, floating action button, empty states.

---

## 1. Backend setup

```bash
cd backend
npm install
cp .env.example .env      # then edit MONGODB_URI / JWT_SECRET
npm run dev                # starts on http://localhost:5000
```

Requirements: Node.js 18+, a running MongoDB instance (local `mongod` or a free
[MongoDB Atlas](https://www.mongodb.com/atlas) cluster — just paste its connection
string into `MONGODB_URI`).

### API reference

| Method | Route                    | Auth | Description                          |
|--------|---------------------------|------|--------------------------------------|
| POST   | `/api/auth/register`      | No   | `{ name, email, password }`          |
| POST   | `/api/auth/login`         | No   | `{ email, password }`                |
| GET    | `/api/auth/me`            | Yes  | Current user profile                 |
| GET    | `/api/tasks`               | Yes  | `?status=pending&sortBy=smart`       |
| POST   | `/api/tasks`               | Yes  | `{ title, description, dateTime, deadline, priority, category }` |
| PATCH  | `/api/tasks/:id`           | Yes  | Partial update of any task field     |
| PATCH  | `/api/tasks/:id/toggle`    | Yes  | Flip `isCompleted`                   |
| DELETE | `/api/tasks/:id`           | Yes  | Delete a task                        |

Authenticated requests need `Authorization: Bearer <token>` (the token returned from
register/login).

---

## 2. Frontend setup (React Native CLI, Android)

This project uses **React Native CLI**, not Expo, per the assignment requirements.

```bash
cd frontend
npm install

# Android only — make sure Android Studio / SDK + an emulator or device are set up
# per https://reactnative.dev/docs/set-up-your-environment
npm run android
```

Before running, open `src/services/api.ts` and check `API_BASE_URL`:

- **Android emulator** talking to a backend on your host machine → keep
  `http://10.0.2.2:5000/api` (10.0.2.2 is the emulator's alias for your host's localhost).
- **Physical Android device** → replace it with your machine's LAN IP, e.g.
  `http://192.168.1.23:5000/api`, and make sure the phone is on the same network.
- **Deployed backend** → point it at your deployed API URL instead.

### Project structure

```
frontend/src/
├── components/     Reusable UI (buttons, inputs, task card, priority badge)
├── context/         AuthContext — global auth state via React Context
├── navigation/       RootNavigator — swaps between auth stack and app stack
├── screens/          Login, Register, TaskList, TaskForm
├── services/         axios client + auth/task API calls
├── types/            Shared TypeScript types
└── utils/theme.ts    Centralized color/spacing/typography tokens
```

### Notes on auth implementation

The assignment allows either Firebase Auth or a custom system — this project implements
a custom email/password system (bcrypt + JWT) so the whole stack, including the MongoDB
task storage, is self-contained and doesn't require external Firebase setup. Swapping in
Firebase Authentication later would mean replacing `authService.ts` and `AuthContext.tsx`
with Firebase SDK calls while leaving the task screens untouched.

### Bonus sort algorithm, explained

`taskController.ts`'s `sortTasks()` computes, for each task:

```
urgency        = 100 / max(hoursUntilDeadline, 0.5)
priorityBonus  = priorityWeight(priority) * 15   // high=3, medium=2, low=1
score          = urgency + priorityBonus
```

Completed tasks always sink to the bottom; among incomplete tasks, higher scores (soon
due and/or high priority) sort first. This gives a single ranked list instead of forcing
the user to pick one dimension at a time, while `deadline`, `priority`, and `createdAt`
remain available as simpler, single-dimension sorts.

---

## What's implemented vs. bonus

**Core** (all implemented): registration, login, add/edit/delete/complete tasks with
title, description, date-time, deadline, priority; task list with status; Node.js +
MongoDB backend; clean project structure with comments throughout.

**Bonus** (implemented): due dates & deadlines, smart mixed sort algorithm, task
categories/tags, filtering (all/pending/completed) + multiple sort modes, custom dark
themed UI with priority color coding.
