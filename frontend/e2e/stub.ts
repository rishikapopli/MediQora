import type { Page } from '@playwright/test'

export const me = { name: 'Asha', lang: 'en', phone: '+91 ••••• ••001' }
export const report = { id: 'r1', added: 1_700_000_000, report_date: '2026-11-14', doc_type: 'blood', text: '', results: [{ test: 'TSH' }], ai: {} }
export const result = { test: 'TSH', value: 6.8, unit: 'µIU/mL', low: 0.4, high: 4.5, status: 'high', urgent: false, review: [], confirmed: false, change: null, related: [], not_on_report: [] }

/** Answers every /api call from memory. Pass `signedIn` to start with a session. */
export async function stubBackend(page: Page, signedIn = false) {
  let session = signedIn
  const json = (body: unknown, status = 200) => ({ status, contentType: 'application/json', body: JSON.stringify(body) })
  await page.route('**/api/**', (route) => {
    const url = new URL(route.request().url())
    const key = `${route.request().method()} ${url.pathname.replace(/^\/api/, '')}`
    if (key === 'GET /me') return route.fulfill(session ? json(me) : json({ error: 'Please log in.' }, 401))
    if (key === 'POST /auth/login' || key === 'POST /auth/signup') { session = true; return route.fulfill(json(me)) }
    if (key === 'POST /auth/code') return route.fulfill(json({ sent: true }))
    if (key === 'POST /auth/verify') { session = true; return route.fulfill(json(me)) }
    if (key === 'POST /auth/logout') { session = false; return route.fulfill(json({ ok: true })) }
    if (key === 'GET /status') return route.fulfill(json({ text: [], voice: false, sms: 'console' }))
    if (key === 'GET /questions') return route.fulfill(json({ questions: [] }))
    if (key === 'GET /reports') return route.fulfill(json({ reports: [report] }))
    if (key === 'GET /reports/r1/analysis') return route.fulfill(json({ results: [result], counts: { low: 0, high: 1, in_range: 0, no_range: 0, check: 0 }, questions: [], note: '' }))
    if (key === 'GET /reports/r1/context') return route.fulfill(json({ links: {}, patterns: [], note: '' }))
    if (key.startsWith('GET /glossary')) return route.fulfill(json({ terms: [], suggestions: [], categories: {}, types: {} }))
    if (key.startsWith('GET /library')) return route.fulfill(json({ items: [] }))
    if (key === 'GET /trends') return route.fulfill(json({ tests: {} }))
    return route.fulfill(json({ error: `not stubbed: ${key}` }, 404))
  })
}
