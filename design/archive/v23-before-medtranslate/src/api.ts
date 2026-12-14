/* Talks to the backend in ../backend through the dev server's /api proxy. */
export type Lang = 'en' | 'hi' | 'pa'
export type Me = { name: string; lang: Lang; phone: string }
export type Row = { test: string; value: number; unit: string | null; low: number | null; high: number | null; needs_check: boolean }
export type Report = { id: string; added: number; report_date: string | null; results: Row[] }
export type Status = 'low' | 'high' | 'in_range' | 'no_range' | 'check'
export type Analysis = {
  results: (Omit<Row, 'needs_check'> & { status: Status; change: { previous: number; direction: 'up' | 'down' | 'same' } | null })[]
  counts: Record<Status, number>
  questions: string[]
  note: string
}
export type Explanation = { summary: string; results: { test: string; explanation: string }[]; note: string }
export type Trends = { tests: Record<string, { date: string; value: number; unit: string | null; status: Status }[]> }

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export async function api<T>(path: string, method = 'GET', body?: object | File): Promise<T> {
  const file = body instanceof File
  let response: Response
  let data: T & { error?: string }
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body ? { 'Content-Type': file ? body.type : 'application/json' } : undefined,
      body: file ? body : body && JSON.stringify(body),
    })
    data = await response.json()
  } catch {
    throw new ApiError(0, 'The MediQora backend is not running on this computer.')
  }
  if (!response.ok) throw new ApiError(response.status, data.error ?? 'Something went wrong.')
  return data
}
