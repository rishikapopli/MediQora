/* Talks to the backend in ../backend through the dev server's /api proxy. */
export type Lang = 'en' | 'hi' | 'pa'
export const LANGS: { id: Lang; label: string; voice: string }[] = [
  { id: 'en', label: 'English', voice: 'en-IN' },
  { id: 'hi', label: 'हिन्दी', voice: 'hi-IN' },
  { id: 'pa', label: 'ਪੰਜਾਬੀ', voice: 'pa-IN' },
]
export type Me = { name: string; lang: Lang; phone: string }
export type Status = 'low' | 'high' | 'in_range' | 'no_range' | 'check'
export type DocType = 'blood' | 'prescription' | 'note' | 'other'
export type Card = {
  measures: string; meaning: string; why_low: string; why_high: string; implications: string
  symptoms: string[]; related_tests: string[]; next_steps: string[]
}
export type Interpretation = { summary: string; cards: Record<string, Card>; questions: string[]; lang: Lang; note: string }
export type Translation = { lang: Lang; lines: { original: string; translation: string; plain: string }[]; summary: string; note: string }
export type Report = {
  id: string; added: number; report_date: string | null; doc_type: DocType; text: string
  results: { test: string }[]
  ai: Record<string, unknown>
}
export type Result = {
  test: string; value: number; unit: string | null; low: number | null; high: number | null; status: Status; urgent: boolean
  change: { previous: number; difference: number; direction: 'up' | 'down' | 'same'; trend: 'improving' | 'worsening' | 'stable' | 'not_judged' } | null
  related: { test: string; value: number; unit: string | null; status: Status }[]
  not_on_report: string[]
}
export type Analysis = { results: Result[]; counts: Record<Status, number>; questions: string[]; note: string }
export type Trends = { tests: Record<string, { date: string; value: number; unit: string | null; status: Status }[]> }
export type AiStatus = { text: string[]; voice: boolean }
export type Term = { term: string; hi: string; pa: string; meaning: Record<Lang, string> }
export type Medicine = {
  name: string; also?: string; slug: string; kind: string; uses: string[]; symptoms: string[]; precautions: string[]
  common: string[]; serious: string[]; mixing: string[]; food: string; pregnancy: string
}

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function send(path: string, method: string, body?: object | File): Promise<Response> {
  const file = body instanceof File
  try {
    return await fetch(`/api${path}`, {
      method,
      headers: body ? { 'Content-Type': file ? body.type : 'application/json' } : undefined,
      body: file ? body : body && JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'The MediQora backend is not running on this computer.')
  }
}

async function read<T>(response: Response): Promise<T> {
  let data: T & { error?: string }
  try {
    data = await response.json()
  } catch {
    throw new ApiError(0, 'The MediQora backend is not running on this computer.')
  }
  if (!response.ok) throw new ApiError(response.status, data.error ?? 'Something went wrong.')
  return data
}

export const api = async <T>(path: string, method = 'GET', body?: object | File) => read<T>(await send(path, method, body))

export async function apiAudio(text: string): Promise<Blob> {
  const response = await send('/speech', 'POST', { text, allow_ai: true })
  if (!response.ok) await read(response)
  return response.blob()
}
