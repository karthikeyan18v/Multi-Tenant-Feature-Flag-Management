# Multi-Tenant Feature Flag Management System

A small SaaS-style feature-flag system with three roles (Super Admin, Organization Admin, End User), a Node/Express + MongoDB backend, and an Angular + Angular Material frontend. Authentication is fully custom (JWT + bcrypt — no third-party auth providers).

---

## Features

- **Super Admin** (static credentials in `.env`) — create and list organizations.
- **Organization Admin** — self-signup (picks an organization at signup), then create / toggle / delete feature flags scoped to their organization.
- **End User** — self-signup (picks an organization), then submit a feature key to check whether it is enabled for their organization.
- **Unified login page** — a single login form for all three roles. After authentication the app routes the user to the right dashboard based on their role.
- **Tenant isolation** — every flag query is filtered by `organizationId` taken from the JWT, so a user can never see or touch another organization's flags.
- **Custom auth** — JWT (HS256) issued at login/signup, bcrypt password hashing, no Auth0/Firebase/Cognito.
- **Angular** — standalone components, signals, Reactive Forms, RxJS, HTTP interceptor, route guards.

---

## Tech stack

| Layer | Choice |
|---|---|
| Frontend | Angular 21 (standalone components, signals), Angular Material, RxJS, Reactive Forms, Router, HTTP Interceptor, Route Guards |
| Backend | Node.js, Express |
| Database | MongoDB (Atlas), Mongoose |
| Auth | Custom — `jsonwebtoken` + `bcryptjs` |
| Dev tools | `dotenv`, `cors`, `nodemon` |

---

## Project structure

```
feature-flag-system/
├── backend/
│   ├── .env                       # PORT, MONGO_URI, JWT_SECRET, super admin creds
│   ├── package.json
│   └── src/
│       ├── server.js              # entrypoint — loads dotenv, connects DB, starts app
│       ├── app.js                 # Express setup + route mounting
│       ├── config/db.js           # Mongoose connect
│       ├── models/                # Organization, User, FeatureFlag
│       ├── controllers/           # auth, organization, featureFlag
│       ├── routes/                # /api/auth, /api/organizations, /api/flags
│       ├── middleware/            # authMiddleware (JWT), roleMiddleware
│       └── utils/generateToken.js
└── frontend/
    ├── angular.json
    ├── package.json
    └── src/app/
        ├── app.config.ts          # providers: router, http, interceptor, animations
        ├── app.routes.ts          # routes with auth + role guards, lazy-loaded
        ├── core/
        │   ├── auth.service.ts    # login/signup/logout, JWT in localStorage (signal-based)
        │   ├── auth.interceptor.ts# attaches Bearer token, auto-logout on 401
        │   ├── auth.guard.ts      # authGuard + roleGuard(...allowed)
        │   ├── organization.service.ts
        │   ├── feature-flag.service.ts
        │   └── models.ts
        ├── shared/layout.component.ts  # toolbar with user/org/role + logout
        └── features/
            ├── login/             # unified login (all roles)
            ├── signup/            # signup (org-admin or end-user) with org dropdown
            ├── super-admin/       # create + list organizations
            ├── org-admin/         # flag CRUD + slide-toggle
            └── end-user/          # feature-check form
```

---

## API

All endpoints are JSON. Authenticated endpoints require `Authorization: Bearer <jwt>`.

| Method | Path | Auth | Notes |
|---|---|---|---|
| `GET` | `/api/health` | none | liveness check |
| `POST` | `/api/auth/login` | none | unified login. Tries super admin (env-based) first, then DB users |
| `POST` | `/api/auth/signup` | none | self-signup for `org_admin` or `end_user`. Picks org by slug |
| `GET` | `/api/organizations/public` | none | minimal `{name, slug}` list — used by signup dropdown |
| `POST` | `/api/organizations` | super_admin | create org |
| `GET` | `/api/organizations` | super_admin | list orgs |
| `POST` | `/api/flags` | org_admin | create flag in own org |
| `GET` | `/api/flags` | org_admin | list flags in own org |
| `PATCH` | `/api/flags/:id` | org_admin | update enabled / description |
| `DELETE` | `/api/flags/:id` | org_admin | delete flag |
| `POST` | `/api/flags/check` | end_user, org_admin | body `{ key }` — returns `{ key, enabled, found }` |

### Data model

- **Organization** — `name`, `slug` (unique, lowercase, hyphenated)
- **User** — `email` (unique), `passwordHash`, `role` (`org_admin` \| `end_user`), `organizationId`
- **FeatureFlag** — `organizationId`, `key`, `enabled`, `description` (compound unique on `{organizationId, key}`)

The Super Admin has **no** User document — credentials live in `.env` only.

---

## Setup

### Prerequisites

- **Node.js** 20+ (tested on 22)
- **npm**
- A MongoDB connection string (Atlas or local)

### 1. Clone

```bash
git clone https://github.com/karthikeyan18v/Multi-Tenant-Feature-Flag-Management.git
cd Multi-Tenant-Feature-Flag-Management
```

### 2. Backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```dotenv
PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@<cluster>/featureflags?appName=Cluster0
JWT_SECRET=replace_with_a_long_random_string
JWT_EXPIRES_IN=12h
SUPER_ADMIN_EMAIL=superadmin@system.local
SUPER_ADMIN_PASSWORD=SuperAdmin@123
```

> `.env` is gitignored — never commit real credentials.

### 3. Frontend

```bash
cd ../frontend
npm install
```

The Angular app expects the backend at `http://localhost:5000` (hardcoded in `src/app/core/*.service.ts`). Change those if you run the backend on a different host/port.

---

## Run

You need two terminals (or two background processes).

### Terminal 1 — backend

```bash
cd backend
npm run dev          # nodemon, auto-restart
# or: node src/server.js
```

You should see:

```
MongoDB connected
Server running on port 5000
```

### Terminal 2 — frontend

```bash
cd frontend
npm start            # ng serve on port 4200
```

Then open **http://localhost:4200**.

---

## How to use it

1. **Sign in as the Super Admin** with the credentials from your `.env` (e.g. `superadmin@system.local` / `SuperAdmin@123`).
2. On the Super Admin console, **create an organization** (e.g. name `Acme Corp`, slug `acme`).
3. Sign out, click **Sign up**, pick that organization, choose role **Organization admin**, and create an account.
4. Sign in as the new admin — you'll land on the Admin Console. **Create a feature flag** (e.g. key `new_dashboard`) and toggle it on.
5. Sign out, sign up again as **End user** for the same organization.
6. Sign in as the end user. On the Feature Check page, enter the key (`new_dashboard`) and submit — you'll see the flag's status for your organization.

A few things to try:
- Toggle the flag off in the Admin Console, then re-check it from the End User view — it flips immediately.
- Enter an unknown key as the end user — you get `Unknown flag` (the API returns `enabled: false, found: false`).
- Sign up an end user under a *different* organization and check the same key — they see whatever value that org has set, not Acme's.

---

## Design notes & trade-offs

- **One Angular app, role-based routing** instead of three separate apps. The brief mentioned three frontends, but the requested UX was "same login page for everyone". One workspace gives a single login + shared services + one CSS theme; if a literal three-app split is needed, each role's routes can be moved into its own project in the same workspace with no logic changes.
- **Flag check is authenticated** — the org id comes from the JWT, not the request body. This stops a client from probing another tenant's flags by spoofing an org id.
- **Hard delete of flags** — simpler for a demo. In production I'd soft-delete and keep an audit trail.
- **Self-signup for end users** — the brief was silent. Self-signup is friendlier for the demo. In a real product, an admin would invite users.
- **Super Admin password as plaintext in `.env`** — convenient for testing. Switch to a bcrypt hash (`SUPER_ADMIN_PASSWORD_HASH`) and `bcrypt.compare` it for production.
- **No SSR** — Angular's `outputMode: server` is removed from `angular.json` so dev runs as a regular SPA. SSR added complexity (Vite pre-bundle invalidation issues) without benefit for a logged-in dashboard.

---

## Troubleshooting

- **`MongoDB connection error`** — check `MONGO_URI` and that your IP is allow-listed in Atlas (`Network Access` → `Add Current IP`).
- **`504 Outdated Optimize Dep` in the browser** — Vite dep-cache is stale. Stop `ng serve`, delete `frontend/.angular/` and `frontend/dist/`, restart.
- **`Port 4200 is already in use`** — kill the previous process. Windows: `Get-NetTCPConnection -LocalPort 4200 | Select OwningProcess` then `Stop-Process -Id <pid> -Force`.
- **CORS errors** — the backend has `cors()` enabled with defaults (any origin). If you've tightened that, allow `http://localhost:4200`.
- **Browser-extension noise in console (`content.js`, `sharebx.js`, blocked Google Analytics)** — that's an extension you have installed, not the app. Test in an Incognito window to confirm.
