# Learning notes (Ajora)

What I learned building Ajora (TanStack Start + React Query + axios, talking to a Spring backend).
Each section: the idea, the mistake I hit (if any), and the rule to remember.

---

## 1. TanStack Router: file-based routes

**How it works**
- Every file in `src/routes/` becomes a page. The generator writes `src/routeTree.gen.ts` (never edit it by hand).
- `createFileRoute('/store/')` only accepts paths that exist in that generated file. TypeScript errors like
  `'"/store/"' is not assignable to '"/"'` mean the generated file is out of date or broken.
- Folders in parentheses, like `(shopper)/`, group files **without** adding to the URL.
  `src/routes/(shopper)/index.tsx` is the URL `/`.
- Route **ID** vs **URL**: the file's ID is `'/(shopper)/'`, but links use the URL: `<Link to="/">`.
- `redirect({ to })`, `<Link to>` and `navigate({ to })` are type-checked against real routes.
  `to: '/login'` errors until `src/routes/login.tsx` exists. Create the page file and the generator adds it.

**Mistake I made**
- `src/routes/index.tsx` and `src/routes/(shopper)/index.tsx` both meant `/`. Two routes with the same URL made
  the generator fail, so new routes (`/store`, `/admin`) were never added, which caused confusing type errors.

**Rules**
- One URL = one file. Watch out for `(group)/index.tsx` clashing with a root `index.tsx`.
- If types look stale after fixing routes, run "TypeScript: Restart TS Server" in VS Code.
- Check the generator's error in the `vite dev` terminal output.

---

## 2. The dev proxy (frontend → backend)

**Why a proxy**
- The browser calls my own site (`localhost:3000/api/...`) and the proxy forwards to the backend.
- To the browser everything is the same origin, so cookies just work and there are no CORS problems.
- Production does the same with `vercel.json` rewrites (`/api`, `/auth`, `/oauth2` → backend).

**What went wrong and why**
1. **Typo:** `changeorigin` must be `changeOrigin`. Options are case-sensitive, and TypeScript didn't catch it
   because the object was declared in a variable first (no excess-property check).
2. **Vite's `server.proxy` never ran.** The `nitro()` plugin adds its own request handler *before* Vite's proxy.
   It treats any URL without a file extension as a page, so `/auth/refresh` was rendered as a 404 page.
   Fix: put the proxy in Nitro instead (`nitro({ devHandlers: [...] })` using `proxyRequest` from `nitro/h3`).
3. **Node bug:** forwarding a request body as a *stream* makes Node's `fetch` crash with
   `expected non-null body source` whenever the backend answers 401, so I got a 502.
   Fix: read the body into memory first (`await event.req.arrayBuffer()`) and forward that.

**Rules**
- In a TanStack Start app, Vite's `server.proxy` doesn't work; use Nitro.
- Every path prefix I proxy belongs to the backend, **including page URLs**.
  Never name a frontend page `/auth/...` or `/api/...`; the backend will answer it instead of my app.
- Keep the dev proxy and `vercel.json` in sync when adding or renaming backend paths.

---

## 3. Debugging lessons

- **Check which server answered.** My "404" was a page from a *different project* (ideabank) still running
  on port 3000. My app had silently moved to 3001. Look at the response body or title, and check running
  processes (`ps`, `ss -ltnp`).
- **Compare direct vs through the proxy.** `curl` the backend directly, then the same request through
  `localhost`. If direct works and the proxy doesn't, the problem is on my side.
- **Browsers send headers that curl doesn't.** The backend worked with curl but returned 500 in the browser.
  The difference was the `Origin` header (browsers always send it on POST). Reproduce with `-H "Origin: ..."`.
- **The page's status vs the API's status.** A 500 on `GET /` (the page) meant a loader threw during server
  rendering, not that the API returned 500.
- **zsh gotchas in test scripts:**
  - `path` is a special variable (tied to `PATH`). Using it as a loop variable breaks every command.
  - zsh doesn't split variables into words, so `${o:+-H "$o"}` passed one broken argument to curl and gave
    fake 400s. Write the arguments out instead.
- **Restarts take a moment.** Right after a config change, test results can be flaky while the server restarts.
  Re-run before concluding anything.

---

## 4. The backend CORS bug (500 on any `Origin`)

- **Symptom:** every request with an `Origin` header got 500, whatever the origin, even the backend's own domain.
- **Likely cause:** Spring CORS config with `allowCredentials(true)` **and** `allowedOrigins("*")`. Spring rejects
  that combination at request time, and it only runs when `Origin` is present.
- **Correct behaviour after the fix:** allowed origin → normal answer (401 when logged out); unknown origin → 403.
- **Temporary frontend workaround:** strip the header in the dev proxy with `filterHeaders: ['origin']`.
  It only fixes dev; production still breaks until the backend is fixed.
- **Remember:** the backend must also allow the production (Vercel) domain, not just localhost.
- A good bug report has a one-line summary, two curl commands (works / fails), the likely cause, a suggested
  fix, and a one-line way to verify the fix.

---

## 5. Cookies and auth

**Who stores and sends cookies**
- Only the **browser** stores cookies. My TanStack server and axios on the server have none.
- The browser attaches cookies automatically to **every** request to the same host (GET, POST, anything).
  Axios doesn't attach cookies itself.
- Browsers store cookies by **host, not port**: `localhost:3000` and `localhost:5173` share cookies.
  Old projects leave cookies behind (e.g. a stale `refreshToken`) that get sent to my backend.
  Clear them when testing auth.

**What the cookies mean**
- **Session/token cookie** (set by the backend after login) = *who I am*. That's how `/api/me` knows the user.
- **`XSRF-TOKEN` cookie + `X-XSRF-TOKEN` header** = proof the request came from my app (CSRF protection).
  Axios copies the cookie into the header automatically for same-origin requests. The names match Spring's
  defaults, so no extra code is needed.
- **HttpOnly** = JavaScript can't *read* it, but the browser still *sends* it.
- **Secure** = HTTPS only, except Chrome and Firefox allow it on `http://localhost`. Safari may not.

**On the server**
- A server-side call has no cookies unless I copy them from the incoming page request:
  `getRequestHeader('cookie')` from `@tanstack/react-start/server`, passed to the axios client's `cookie` option.
- The server can **forward** cookies but **can't set** new ones in the browser. So login, logout and token
  refresh must be browser calls.

---

## 6. Axios client

- `baseURL: ''` means "relative to the current page". In the browser that goes through the proxy (good).
  On the server there is no current page, so it fails with **"Invalid URL"**.
- Server code needs an absolute URL: `createApiClient({ baseURL: process.env.BACKEND_URL, cookie })`.
- `process.env` isn't available in the browser. Don't use it as the browser client's base URL (and it would
  bypass the proxy anyway).
- **Interceptors:** `use(onSuccess, onError)`. The two functions are independent; changing one doesn't affect
  the other.
- **Unwrap the response envelope in exactly one place.** I unwrapped in the interceptor
  (`response.data.data`) *and* in the function (`.data` again), which gave `undefined`.
- **Type the call:** `api.get<ApiResponse<User>>('/api/me')`. Without it `response.data` is `any`, and `any`
  silently passes any return type, so the declared `Promise<...>` type checks nothing.
- My interceptor converts axios errors into my own `ApiError` (`status`, `errorCode`, `message`,
  `fieldErrors`, `traceId`). After that, `error.response` doesn't exist; use `error.status`.
- Caveat to fix someday: a *cancelled* request also has no response, so it's reported as a network error.

---

## 7. SSR in TanStack Start (where code runs)

| Situation | Where `beforeLoad` / `loader` run |
|---|---|
| Reload or first visit | **server** |
| Clicking a link inside the app | **browser** |

- `beforeLoad` runs in the same places as `loader`. Switching between them changes *when*, not *where*.
- Only the route's `ssr` option controls where:
  - `ssr: false` = browser only (simplest: one client, cookies automatic);
  - `ssr: 'data-only'` = data on the server, component in the browser;
  - the default = everything on the server on a reload.
  - App-wide: `defaultSsr` in `createStart(...)`, not in `createRouter`.
- `createIsomorphicFn().server(...).client(...)` picks a different implementation on server vs browser.
  Useful for "server client with forwarded cookie" vs "browser client through the proxy".
- If a loader throws during server rendering, the route shows its error screen and the page is sent as **500**.
- **Loaders block rendering.** The page waits for the data. If the data call fails, there's no page at all.
- **Cost of `ssr: false`:** a blank moment on reload (add a `pendingComponent`), and search engines and link
  previews see an empty page. Bad for public shop pages, fine for account, checkout and admin.

---

## 8. React Query with TanStack Start

- The `QueryClient` is created in `integrations/tanstack-query/root-provider.tsx` and passed into the router
  as `context`. `setupRouterSsrQueryIntegration` adds the `QueryClientProvider` for me.
- **In loaders / `beforeLoad`:** `({ context: { queryClient } }) => queryClient.ensureQueryData(opts)`.
- **In components:** the normal hooks (`useQuery`, `useSuspenseQuery`, `useQueryClient`). No context needed.
- Define each query once with `queryOptions({ queryKey, queryFn, ... })` and reuse it everywhere, so all
  callers share one cache.
- `useSuspenseQuery` won't render until it has data (pairs with a loader). `useQuery` renders immediately and
  fetches on mount.
  - Fetch on click instead: `enabled: false` + call `refetch()`.
- **React Query v5 removed `onError` / `onSuccess` from queries** (only mutations have them now).
  Handle errors in the `queryFn` or the route instead.
- Failed queries **retry 3 times** in the browser by default. Use `retry: false` for the session query, or a
  guest triggers 4 calls.
- `staleTime: 0` (default) = "immediately outdated", so it refetches on mount and navigation. Give the session
  query a few minutes.
- After login or logout: `invalidateQueries` / `setQueryData` on the session query.

---

## 9. Auth pattern I settled on

1. **`getShopperSession` only reports:** returns the user, returns `null` on 401 (guest), re-throws anything else.
   ```ts
   catch (error) {
     if (isApiError(error) && error.status === 401) return null
     throw error
   }
   ```
2. **Routes decide what to do:**
   - Public pages: `user === null` → show "Sign in".
   - Protected pages: one parent route guards them all:
     ```ts
     beforeLoad: async ({ context: { queryClient } }) => {
       const user = await queryClient.ensureQueryData(sessionQuery)
       if (!user) throw redirect({ to: '/login' })
     }
     ```
3. Only redirect on **401**. A 500 or a network error doesn't mean "logged out".
4. In loaders / `beforeLoad` use `throw redirect(...)`. `navigate` (from `useNavigate`) only works inside components.
5. A redirect thrown inside a `queryFn` used by `useQuery` does **not** navigate; it's just a query error.

---

## 10. TypeScript gotchas I hit

- **Destructuring vs type annotation in parameters:**
  - `(context: { queryClient }) => ...` declares a variable `context` *of type* `{ queryClient }`.
    It creates no `queryClient` variable.
  - `({ context: { queryClient } }) => ...` is destructuring: it pulls `queryClient` out of `args.context`.
- **Arrow functions with braces don't return automatically:**
  ```ts
  () => value            // returns value
  () => { value }        // returns nothing (void)
  () => { return value } // returns value
  ```
  This caused `Property 'get' does not exist on type 'void | AxiosInstance'`.
- **Where types go:**
  - `const fn: X = ...` types the *variable* (the function itself), so `ApiResponse<T>` there is wrong;
  - `(): Promise<X> =>` types what the function *returns*;
  - `get<X>()` types what the *server sends*.
- **`catch (error)`:** `error` is `unknown`. Narrow it first with a type guard
  (`isApiError(error)` or `error instanceof ApiError`).
- `if (ApiError && ...)` checks the *class*, which is always truthy. It doesn't check the error at all.
- `return promise` without `await` inside `try`: a rejection happens after leaving the `try`, so the `catch`
  never runs. Use `return await` or `const x = await ...`.
- Generic `T` must be declared somewhere; `ApiResponse<T>` with no `T` in scope is an error.

---

## 11. React bits

- `onClick={() => handleClick}` does **nothing** (it only mentions the function). Use `onClick={handleClick}`.
- Click event type: `React.MouseEvent<HTMLButtonElement>`.
- Leftover starter text is easy to mistake for "the wrong page is showing". Check the JSX first.

---

## 12. Tailwind v4 / CSS

- Add theme values in `@theme { --color-primary: #4a0a1f; }`. That gives `bg-primary`, `text-primary` and
  `bg-primary/80`.
- `@import 'tailwindcss'` includes Preflight (a reset): `box-sizing: border-box` and `body { margin: 0 }` are
  already done, and buttons lose their default look (style them with classes).
- `min-height: 100%` on `body` does nothing unless `html` has a fixed height. Use `min-h-dvh` instead.
- TanStack Start renders straight into `<body>`; there's no `#app` element.
- A fuller theme: brand color shades, background/foreground, muted text, border, success/error,
  `--font-sans`, radius. Take the names from the design file.

---

## 13. Axios interceptors: token refresh, built properly

### What an interceptor is

An interceptor is a function axios runs on **every** request or response, before your code sees it. A response
interceptor takes two handlers:

```ts
instance.interceptors.response.use(
  (response) => response,   // 1. runs for 2xx responses
  async (error) => { ... }, // 2. runs for everything else (4xx, 5xx, network errors)
)
```

What the error handler does decides what the caller receives:

| The error handler... | The caller's `await api.get()`... |
|---|---|
| `throw something` | rejects with `something` (lands in `catch` / `onError`) |
| `return value` | **resolves** with `value`, as if the request had succeeded |
| `return instance(config)` | waits for that new request and gets its result |

The third row is the trick behind token refresh: the caller never knows a retry happened.

### Why refresh is needed

- **Access token cookie:** short-lived (15 min here). It's sent with every request.
- **Refresh token cookie:** long-lived (7 days). Its only job is to get a new access token from the refresh
  endpoint.
- The backend never refreshes on its own. When the access token expires, requests get **401**, and someone has
  to call refresh.
- Refreshing once when the app loads (in a context/useEffect) is not enough. A user who stays 20 minutes gets
  401s. Refresh must happen **when a 401 happens**, so it belongs in the interceptor.

### The finished interceptor (Ajora)

```ts
instance.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (!axios.isAxiosError(error)) throw error              // (a)

    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean }
    const isAuthCall = originalRequest.url?.includes('/auth/') // (b)

    if (error.response?.status === 401 && !originalRequest._retry && !isAuthCall) {
      originalRequest._retry = true                           // (c)

      const refreshPath = originalRequest.url?.startsWith('/api/admin')
        ? '/api/admin/auth/refresh'
        : originalRequest.url?.startsWith('/api/store-portal')
          ? '/api/store-portal/auth/refresh'
          : '/auth/refresh'                                   // (d)

      try {
        await instance.post(refreshPath)                      // (e)
      } catch {
        throw toApiError(error)                               // (f)
      }
      return instance(originalRequest)                        // (g)
    }

    throw toApiError(error)                                   // (h)
  },
)
```

What each part does:
- **(a)** If it's not an axios error (a bug in your own code), rethrow it as is.
- **(b)** Auth calls (login, register, refresh) must never trigger a refresh. A 401 from login means "wrong
  password". A 401 from refresh means "really logged out".
- **(c)** `_retry` is our own flag on the request config. It means "already retried once" and stops loops.
- **(d)** Each role has its own refresh endpoint, chosen from the URL prefix.
- **(e)** Use `instance`, not a global `api`. The server-side client has its own `baseURL` and cookie, and a
  global client would lose them ("Invalid URL").
- **(f)** Refresh failed, so the user is logged out. Throw the **original** 401 as an `ApiError`.
- **(g)** The retry sits **outside** the `try`, so its own errors aren't mistaken for "refresh failed". It also
  passes back through this interceptor, and since `_retry` is now true, it can't loop.
- **(h)** Every other error ends here, as an `ApiError`.

### The whole flow

```
GET /api/me → 401 (access token expired)
  → interceptor: 401, not retried, not an auth call
  → POST /auth/refresh → 200, new access cookie set by the browser
  → retry GET /api/me → 200
  → the caller gets the user and never saw the 401

7 days later:
GET /api/me → 401 → POST /auth/refresh → 401 → throw ApiError(401)
  → getCurrentUserSession returns null → beforeLoad redirects to /login
```

### Traps I fell into (and what each one caused)

| Mistake | What happened |
|---|---|
| `status !== 401` instead of `=== 401` | Refreshed on every 404/500 and never on an actual 401 |
| `return instance(originalRequest)` outside the `if` | Every error retried forever: an **infinite loop** |
| `return Promise.reject(error)` | The raw AxiosError leaked out, `isApiError` failed, so the 401 → null check broke and the toasts showed "Something went wrong" |
| Retrying with the global `api` | The server client's `baseURL` and cookie were lost |
| `try { refresh; return retry }` together | A failed retry was reported as "refresh failed" and the user was logged out wrongly |
| Removed `return instance` from the factory | `createApiClient()` returned `undefined` |
| `_retry: boolean` (required) | Says the field always exists, but it doesn't until we set it. Use `_retry?:` |
| `Property '_retry' does not exist` | TS doesn't know our own field. Widen the type with `& { _retry?: boolean }`, or use module augmentation (`declare module 'axios'`) |

### Rules for building any interceptor

1. **Every exit is either `throw ApiError` or `return a response`.** Never leak raw errors; the rest of the app
   depends on one error shape.
2. **Every retry needs a stop condition.** Here that's the `_retry` flag plus `isAuthCall`.
3. **Use the instance being configured**, never a global client.
4. **Keep `try` blocks small:** wrap only the line whose failure you're handling.
5. **Walk through every status by hand** (200, 400, 401, 401-after-refresh, 404, 500, network down) and ask:
   what does the caller receive? Bugs show up quickly this way.

### Later improvements

- **Concurrent 401s:** three requests failing at once fire three refreshes. Share one promise:
  `refreshPromise ??= instance.post(path).finally(() => (refreshPromise = null))`. This matters when the
  backend rotates refresh tokens.
- **SSR:** on reload, `beforeLoad` runs on the server. The server can refresh, but the new cookies don't reach
  the browser. The simple fix is `ssr: false` on logged-in sections.
- **Shared `/api/me`:** its URL doesn't say which role is asking, so it always uses the shopper refresh. Ask
  the backend whether `/auth/refresh` works for all roles.

---

## 14. Session state: React Query, not AuthContext

- `useAuth()` threw "must be used within a provider" because `<AuthProvider>` was never rendered (it wasn't even
  exported). A context only works for components **inside** its provider.
- I didn't need the context anyway. React Query's cache **is** a shared global store. Every component calling
  `useQuery(currentUserQuery())` gets the same cached user, with one request.
- Call the **query**, not the raw function. `getCurrentUserSession()` makes a request every time it runs;
  `useQuery(...)` reads the cache.
- One function, `getCurrentUserSession` (`/api/me`), for every role. `user.role` tells you who it is. Type
  `role` as a union (`'SHOPPER' | 'ADMIN' | 'STORE'`) so typos become errors.
- After login: `queryClient.invalidateQueries({ queryKey: ['currentUser'] })`. After logout:
  `removeQueries(...)`. These replace `setUser` / `setIsAuthenticated`. Logged in = `!!user`.
- Never call `setState` during render (e.g. `setUser(data)` in the component body). It re-renders and loops.
- Each section's layout `beforeLoad` checks: no user → `/login`; wrong role → home. Frontend role checks only
  affect what the user sees; the backend must enforce access.
- `toast` inside a loader does nothing on a server render. Show messages on the page you redirect to.
- When context **is** right: shared state that doesn't come from the server (theme, cart drawer open, form
  drafts).
- Login `onSuccess` crashed because `loginShopper` returned `response.data.data` (just the token expiry times),
  and `data.data.message` read a property of `undefined`. In React Query v5, **an error thrown inside
  `onSuccess` sends the mutation to `onError`**. Untyped `api.post` returned `any`, so TS couldn't warn me.

---

## Checklist for the next project

- [ ] One file per URL; no clashing `index.tsx` files.
- [ ] Proxy in Nitro (not `server.proxy`); body buffered; `vercel.json` rewrites match.
- [ ] No frontend pages under proxied prefixes (`/api`, `/auth`, `/oauth2`).
- [ ] Test the backend with an `Origin` header early; confirm CORS allows localhost **and** production.
- [ ] Browser client: `baseURL: ''`. Server client: `BACKEND_URL` + forwarded cookie (or use `ssr: false`).
- [ ] Unwrap the API envelope in one place; type every axios call.
- [ ] Session function returns `null` on 401; guards live in `beforeLoad`; `retry: false` + `staleTime` on
      the session query.
- [ ] Login, logout and refresh happen in the browser.
- [ ] Clear old `localhost` cookies before testing auth.
- [ ] Refresh on 401 inside the axios interceptor: `_retry` flag, skip auth calls, retry with `instance`,
      always throw `ApiError`.
- [ ] Session lives in React Query (one `currentUser` query), not a context.
