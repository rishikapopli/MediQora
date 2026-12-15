import { vi } from 'vitest'

type Reply = unknown | { status: number; body: unknown } | ((init: RequestInit | undefined, url: string) => unknown)
export type Calls = { method: string; path: string; body?: unknown }[]

/** Stands in for the backend. Keys look like "GET /medicines" and match the start of the path. */
export function mockApi(routes: Record<string, Reply>) {
  const calls: Calls = []
  vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const path = String(input).replace(/^\/api/, '')
    const method = init?.method ?? 'GET'
    const key = Object.keys(routes).sort((a, b) => b.length - a.length).find((k) => `${method} ${path}`.startsWith(k))
    calls.push({ method, path, body: typeof init?.body === 'string' ? JSON.parse(init.body) : init?.body })
    if (!key) return new Response(JSON.stringify({ error: `no mock for ${method} ${path}` }), { status: 404 })
    let reply = routes[key]
    if (typeof reply === 'function') reply = reply(init, path)
    const wrapped = reply as { status?: number; body?: unknown }
    const status = wrapped && typeof wrapped === 'object' && 'status' in wrapped && 'body' in wrapped ? wrapped.status! : 200
    const body = status === 200 && wrapped && typeof wrapped === 'object' && 'status' in wrapped && 'body' in wrapped ? wrapped.body : wrapped?.body ?? reply
    return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
  }))
  return calls
}
