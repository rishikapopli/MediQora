/* Talks to the backend in ../backend through the dev server's /api proxy. */
export type Lang = 'en' | 'hi' | 'pa'
export const LANGS: { id: Lang; label: string; voice: string }[] = [
  { id: 'en', label: 'English', voice: 'en-IN' },
  { id: 'hi', label: 'हिन्दी', voice: 'hi-IN' },
  { id: 'pa', label: 'ਪੰਜਾਬੀ', voice: 'pa-IN' },
]
export type Me = { name: string; lang: Lang; phone: string; via?: 'phone' | 'email'; contact?: string; mobile?: string; mobile_verified?: boolean }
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
  test: string; value: number; unit: string | null; low: number | null; high: number | null; status: Status; urgent: boolean; review: string[]; confirmed: boolean
  change: { previous: number; difference: number; direction: 'up' | 'down' | 'same'; trend: 'improving' | 'worsening' | 'stable' | 'not_judged' } | null
  related: { test: string; value: number; unit: string | null; status: Status }[]
  not_on_report: string[]
}
export type Analysis = { results: Result[]; counts: Record<Status, number>; questions: string[]; note: string }
export type TrendPoint = { date: string; value: number; unit: string | null; status: Status; low?: number | null; high?: number | null }
export type Trends = { tests: Record<string, TrendPoint[]>; summary?: { reports: number; dated: number; undated: number; tracked: number; outside: number } }
export type AiStatus = { text: string[]; voice: boolean; sms?: 'console' | 'live' | 'off'; email?: 'console' | 'live' | 'off' }
export type Term = {
  id: string; term: string; full: string; aka: string[]; type: string; category: string; say: string
  hi: string; pa: string; meaning: Record<Lang, string>
}
export type Glossary = { terms: Term[]; suggestions: string[]; categories: Record<string, string>; types: Record<string, string> }
export type SourceRef = { title: string; url: string; publisher: string; date: string }
export type TermDetail = {
  term: Term | null; title: string; related: { id: string; term: string }[]; range_note: string; attention: string; problem: string
  profile: { sections: { heading: string; paragraphs: string[] }[]; references: string[]; source: SourceRef } | null
}
export type Found = { results: { rxcui: string | null; name: string; note: string }[]; suggestions: string[]; missed?: string[]; page: number; more: boolean; source: string }
export type Medicine = {
  rxcui: string; name: string; indian_name: string | null; ingredients: string[]; classes: string[]; brands: string[]; products: string[]; manufacturer: string | null
  sections: { key: string; heading: string; text: string; cut: boolean }[]; source: SourceRef | null
  links: { title: string; url: string }[]; india: { status: string; links: { title: string; url: string }[] }
}
export type MedReport = {
  lang: Lang; emergency: string; note: string; cut: string[]
  facts: {
    name: string; indian_name: string | null; ingredients: string[]; classes: string[]; brands: string[]; forms: string[]; manufacturer: string | null
    dosing: { text: string; cut: boolean } | null; source: SourceRef | Record<string, never>; jurisdiction: string
    india: { status: string; links: { title: string; url: string }[] }; links: { title: string; url: string }[]
  }
  report: {
    summary: string; uses: { conditions: string[]; symptoms: string[] }; how: { simple: string; inside_body: string[] }
    side_effects: { common: string[]; less_common: string[]; serious: string[]; urgent: string[] }
    precautions: { conditions: string[]; allergies: string[]; pregnancy_breastfeeding: string[]; age: string[]; liver_kidney: string[] }
    interactions: { medicines: { with: string; why: string }[]; warnings: string[] }; storage: string[]; faqs: { question: string; answer: string }[]
  }
  references: Record<string, { key: string; heading: string }[]>
}
export type MedAnswer = { points: { text: string; sections: string[] }[]; not_covered: string[]; enough: 'yes' | 'partly' | 'no'; lang: Lang; emergency: string; note: string; used: { key: string; heading: string; quote: string }[] }
export type Resolved = { brand: string; ingredients: { rxcui: string; name: string }[]; unconfirmed: string[]; sure: boolean; note: string }
export type Check = {
  identified: { asked: string; rxcui: string; name: string; ingredients: string[]; has_label: boolean }[]
  unidentified: { name: string; suggestions: string[] }[]
  pairs: {
    between: string[]; status: 'known' | 'potential' | 'insufficient' | 'none_found'; explanation: string; same_ingredient: string[]
    evidence: { section: string; quote: string; label_of: string }[]; sources: { title: string; url: string }[]
  }[]
  notes: { medicine: string; food: { section: string; quote: string }[]; conditions: { section: string; quote: string; condition: string }[]; source: { title: string; url: string } }[]
  note: string
}
export type Paper = {
  id: string; title: string; date: string; journal: string; doi: string | null; url: string; retracted: boolean
  kind: { key: string; label: string; shows: string; limits: string }; abstract: string; summary: string; summary_is: string
}
export type Papers = { results: Paper[]; total: number; page: number; more: boolean; source: string }
export type Trial = {
  id: string; title: string; status: string; start: string | null; updated: string | null; type: string; phases: string[]
  has_results: boolean; conditions: string[]; summary: string; url: string; limits: string
}
export type Trials = { results: Trial[]; total: number; next: string | null; source: string }
export type Answer = {
  points: { text: string; sources: string[] }[]; not_covered: string[]; enough: 'yes' | 'partly' | 'no'; note: string
  sources: { id: string; kind: string; title: string; url: string; date: string; quote: string; used: boolean }[]
}
export type Explanation = {
  summary: string; points: { heading: string; text: string }[]; ask_doctor: string[]; not_covered: string[]
  lang: Lang; title: string; url: string; note: string
}
export type ReportAnswer = {
  points: { heading: string; text: string; sources: string[] }[]; ask_doctor: string[]; not_covered: string[]; enough: 'yes' | 'partly' | 'no'
  lang: Lang; question: string; urgent: string[]; note: string; sources: Answer['sources']
}
export type Saved = { ref: string; title: string; note: string }
export type Context = {
  links: Record<string, { id: string; term: string }>
  patterns: { test: string; status: 'low' | 'high'; term: { id: string; term: string } | null }[][]
  note: string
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
