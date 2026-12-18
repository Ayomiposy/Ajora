# Ajora

> **Lock it. Own it.**
> Shop fresh foodstuffs today, or lock in today's price and buy later.

Ajora is a web app for buying foodstuffs. Shoppers can **buy now** at the current price, or use **Price Lock**
to reserve today's price and complete the purchase later. When food prices change week to week, the price you
lock is the price you pay.

This repository is the **frontend** (TanStack Start + React). It talks to a separate REST backend (Spring)
through a same-origin proxy.

---

## Table of contents

- [Why Ajora](#why-ajora)
- [Features](#features)
- [App sections](#app-sections)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [How the frontend talks to the backend](#how-the-frontend-talks-to-the-backend)
- [Authentication](#authentication)
- [Styling and UI components](#styling-and-ui-components)
- [Deployment](#deployment)
- [Roadmap](#roadmap)
- [Author](#author)

---

## Why Ajora

Food prices can rise between the day you plan a purchase and the day you can pay for it. Ajora gives shoppers
two ways to buy:

| | **Buy Now** | **Price Lock** |
|---|---|---|
| What it does | Buy foodstuffs at today's price | Reserve today's price for a later purchase |
| Good for | Immediate needs | Planning ahead, buying when funds are ready |
| Value | Fresh items, delivered when you need them | Protection from price increases |

**Your wallet, your rules:** shoppers decide when to buy and at what price, instead of reacting to the market.

Built for the Nigerian market first: phone numbers default to Nigeria (+234), and shoppers can register a
WhatsApp number so they can be reached where they already chat.

---

## Features

**Available now**
- Animated onboarding splash screen with the product story and calls to action (Get Started / Sign In).
- Shopper auth layout: brand panel on large screens, form on the right; single column on mobile.
- Shopper registration form: name, phone (with country picker), WhatsApp number (or "same as phone"),
  email, password and confirmation, and Terms of Service consent.
- Shared API client with consistent error handling (backend errors become a typed `ApiError` with
  status, error code, message, field errors and trace ID).
- Session lookup (`/api/me`) that treats "not signed in" as a guest instead of an error.
- Dev proxy so the browser only ever talks to its own origin (cookies and CSRF just work).

**In progress / planned:** see the [Roadmap](#roadmap).

---

## App sections

| Section | URL | Who it's for | Status |
|---|---|---|---|
| Shopper home | `/` | Shoppers and guests | In progress |
| Register | `/register` | New shoppers | UI built, API wiring next |
| Sign in | `/login` | Returning shoppers | Placeholder |
| Store | `/store` | Store-side users | Placeholder |
| Admin | `/admin` | Ajora admins | Placeholder |

Shopper pages live in a route group, `src/routes/(shopper)/`. Auth pages (`register`, `login`) share one
layout through `src/routes/(shopper)/(auth)/route.tsx`. Folders in parentheses group files without adding
to the URL.

---

## Tech stack

| Area | Tools |
|---|---|
| Framework | [TanStack Start](https://tanstack.com/start) (React 19, SSR, server functions) on Vite + Nitro |
| Routing | [TanStack Router](https://tanstack.com/router) (file-based, fully type-safe routes) |
| Server state | [TanStack Query](https://tanstack.com/query) v5, integrated with the router for SSR |
| HTTP | [axios](https://axios-http.com/) with a shared client and response interceptor |
| Styling | [Tailwind CSS](https://tailwindcss.com/) v4 (theme in CSS via `@theme`) |
| UI components | [shadcn/ui](https://ui.shadcn.com/) on [Base UI](https://base-ui.com/), [lucide-react](https://lucide.dev/) icons |
| Forms | [react-international-phone](https://github.com/goveo/react-international-phone) for phone input |
| Notifications | [sonner](https://sonner.emilkowal.ski/) toasts |
| Tooling | TypeScript, ESLint ([@tanstack/eslint-config](https://tanstack.com/config/latest/docs/eslint)), Prettier, Bun |
| Hosting | [Vercel](https://vercel.com/) |

---

## Getting started

**Requirements**
- [Bun](https://bun.sh/) (Node.js 22+ also works for running Vite)
- Access to the Ajora backend API

**Steps**

```bash
# 1. Install dependencies
bun install

# 2. Create your environment file
echo "BACKEND_URL=https://your-backend.example.com" > .env

# 3. Start the dev server
bun --bun run dev
```

Open http://localhost:3000.

> If port 3000 is already taken (another project's dev server), Vite silently moves to 3001. Stop the other
> server so the app, its cookies and the proxy all stay on `localhost:3000`.

---

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `BACKEND_URL` | Yes | Base URL of the Ajora backend, e.g. `https://api.example.com` (no trailing slash needed). Used by the dev proxy and server-side requests. |

`.env` is git-ignored. Never commit real URLs or secrets.

---

## Scripts

| Command | What it does |
|---|---|
| `bun --bun run dev` | Start the dev server on port 3000 (with the backend proxy) |
| `bun --bun run build` | Production build |
| `bun --bun run preview` | Preview the production build locally |
| `bun --bun run lint` | Run ESLint |
| `bun --bun run format` | Format with Prettier and auto-fix lint issues |
| `bun --bun run check` | Check formatting without writing |

---

## Project structure

```
ajora/
├── src/
│   ├── routes/                     # File-based routes (each file = a page)
│   │   ├── __root.tsx              # HTML shell, global providers, devtools
│   │   ├── (shopper)/              # Shopper area (no URL prefix)
│   │   │   ├── index.tsx           # /  (shopper home)
│   │   │   └── (auth)/
│   │   │       ├── route.tsx       # Shared auth layout (brand panel + form)
│   │   │       ├── register.tsx    # /register
│   │   │       └── login.tsx       # /login
│   │   ├── store/index.tsx         # /store
│   │   └── admin/index.tsx         # /admin
│   ├── components/
│   │   ├── onboarding/             # Splash screen
│   │   └── ui/                     # Inputs, checkbox, field, label, separator…
│   ├── shared/
│   │   ├── api/axios.ts            # API client(s) + error interceptor
│   │   ├── api/errors.ts           # ApiError class and isApiError guard
│   │   ├── auth/auth.ts            # Session helpers (getShopperSession)
│   │   └── Types/types.ts          # API envelope and user types
│   ├── integrations/tanstack-query # QueryClient setup + devtools
│   ├── lib/utils.ts                # cn() class-name helper
│   ├── router.tsx                  # Router + Query SSR integration
│   ├── routeTree.gen.ts            # GENERATED (do not edit)
│   └── styles.css                  # Tailwind import + theme tokens
├── vite.config.ts                  # Plugins + dev proxy to the backend
├── vercel.json                     # Production rewrites to the backend
├── components.json                 # shadcn/ui config
└── learning.md                     # Lessons learned while building Ajora
```

**Import aliases:** `#/…` and `@/…` both point to `src/`.

---

## How the frontend talks to the backend

The browser never calls the backend directly. It calls its own origin, and requests under these prefixes are
forwarded to `BACKEND_URL`:

```
/api/**     /auth/**     /oauth2/**
```

```
browser ──► localhost:3000/api/me ──► dev proxy ──► BACKEND_URL/api/me
browser ──► <your-app>.vercel.app/api/me ──► Vercel rewrite ──► BACKEND_URL/api/me
```

Why: the browser sees one origin, so session cookies are stored for the app's own domain, no CORS setup is
needed for normal calls, and axios sends the CSRF header automatically.

- **Development:** a Nitro dev handler in `vite.config.ts`. Vite's own `server.proxy` doesn't run in TanStack
  Start, because Nitro handles requests first.
- **Production:** rewrites in `vercel.json`.
- Keep both lists in sync when adding a backend prefix.
- **Never create a frontend page under a proxied prefix** (e.g. `/auth/login`): the backend would answer it.
  Auth pages use `/login` and `/register`.

### API client

`src/shared/api/axios.ts` exports:
- `api`: the browser client (`baseURL: ''`, goes through the proxy, sends cookies).
- `createApiClient({ baseURL, cookie })`: build a client for server-side calls with the user's forwarded cookie.
- `getApi()`: picks the server or browser client automatically (`createIsomorphicFn`).

Every backend response uses one envelope:

```ts
{ statusCode, message, errorCode, data, traceId, timestamp }
```

Failed requests are converted into an `ApiError`:

```ts
if (isApiError(error)) {
  error.status       // e.g. 401
  error.errorCode    // e.g. 'AUTHENTICATION_REQUIRED', 'VALIDATION_FAILED'
  error.message      // human-readable, from the backend
  error.fieldErrors  // per-field messages for validation errors
  error.traceId      // for reporting issues to the backend team
}
```

---

## Authentication

- Cookie-based sessions issued by the backend, plus CSRF protection (`XSRF-TOKEN` cookie →
  `X-XSRF-TOKEN` header, sent by axios automatically).
- `getShopperSession()` calls `/api/me` and returns the user, or `null` for a guest (401). Other errors are
  re-thrown.
- **Public pages** read the session and show guest or signed-in UI.
- **Protected pages** guard in `beforeLoad` and `throw redirect({ to: '/login' })` when there is no user.
- Login, logout and token refresh run in the browser so the browser receives the new cookies.

---

## Styling and UI components

- Theme tokens live in `src/styles.css` under `@theme` (brand primary: `#4a0a1f`).
- UI primitives are added with shadcn/ui:
  ```bash
  bunx --bun shadcn@latest add <component>
  ```
  Commit first and review `git diff src/styles.css` afterwards: the CLI can add its own color variables and
  override the brand `primary`.
- The phone input is themed through its CSS variables (`--react-international-phone-*`) in `styles.css`.

---

## Deployment

Deployed on **Vercel** (`"framework": "tanstack-start"` in `vercel.json`).

1. Set `BACKEND_URL` in the Vercel project's environment variables.
2. Make sure the backend's CORS settings allow the production domain (with credentials).
3. Push to the main branch, or run `vercel deploy`.

---

## Roadmap

- [x] Project setup: TanStack Start, Router, Query, Tailwind v4, shadcn/ui
- [x] Dev proxy and production rewrites to the backend
- [x] API client with typed error handling
- [x] Onboarding splash screen
- [x] Auth layout and registration form UI
- [ ] Registration and login connected to the API, with validation messages
- [ ] Route guards for signed-in areas
- [ ] Product catalogue and shopper home
- [ ] Buy Now: cart and checkout
- [ ] Price Lock: lock a price, view locks, complete a locked purchase
- [ ] Wallet
- [ ] Store dashboard
- [ ] Admin dashboard

---

## Author

**Ayomiposi**: [github.com/Ayomiposy](https://github.com/Ayomiposy)
