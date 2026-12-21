import { defineConfig, loadEnv } from 'vite'
import { devtools } from '@tanstack/devtools-vite'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'

import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { nitro } from 'nitro/vite'
import { defineHandler, proxyRequest } from 'nitro/h3'
import svgr from 'vite-plugin-svgr'

/*
 * DEV PROXY: how requests to the backend work while running `bun run dev`
 *
 *   browser ──► localhost:3000/auth/refresh ──► (this proxy) ──► BACKEND_URL/auth/refresh
 *
 * Why not Vite's `server.proxy`?
 *   The nitro() plugin handles every request first and renders any URL
 *   without a file extension as a page, so Vite's proxy never runs.
 *   Nitro's `devHandlers` run before that page rendering, so the proxy
 *   goes there instead.
 *
 * Production (Vercel) does not use this: vercel.json rewrites the same
 * three paths to the backend.
 */

// URLs starting with these go to the backend instead of our pages.
const BACKEND_PATHS = ['/api', '/auth', '/oauth2']

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  if (!env.BACKEND_URL) throw new Error('BACKEND_URL is missing from .env')
  const backendUrl = env.BACKEND_URL.trim().replace(/\/$/, '') // drop trailing "/"

  // Runs for every request whose URL starts with one of BACKEND_PATHS.
  const backendProxy = defineHandler(async (event) => {
    // 1. Same path on the backend: /auth/refresh?x=1 → BACKEND_URL/auth/refresh?x=1
    const target = backendUrl + event.url.pathname + event.url.search

    // 2. Read the request body (JSON, form data…) into memory first.
    //    Forwarding it as a stream hits a Node bug that turns any
    //    backend 401 into a 502.
    const hasBody = event.req.method !== 'GET' && event.req.method !== 'HEAD'
    const body = hasBody ? await event.req.arrayBuffer() : undefined

    // 3. Send it on and return the backend's response to the browser.
    //    The Host header is set to the backend's automatically
    //    (what `changeOrigin: true` did in Vite).
    return proxyRequest(event, target, {
      cookieDomainRewrite: '', // backend cookies are saved for localhost
      fetchOptions: { body, duplex: undefined },
    })
  })

  return {
    resolve: { tsconfigPaths: true },
    plugins: [
      devtools(),
      nitro({
        // devHandlers only exist in dev; they are left out of the build.
        devHandlers: BACKEND_PATHS.map((path) => ({
          route: `${path}/**`, // "/**" = anything under this path
          handler: backendProxy,
        })),
      }),
      tailwindcss(),
      tanstackStart(),
      viteReact(),
      svgr(),
    ],
  }
})
