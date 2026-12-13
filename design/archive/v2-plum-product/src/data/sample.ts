/**
 * Fictional sample data. No real person, lab or result.
 * These types are the shape the future API is expected to return.
 */
export interface LabResult {
  id: string
  name: string
  long: string
  unit: string
  low: number | null
  high: number | null
  /** One value per entry in REPORTS. */
  values: number[]
  plain: string
}

export interface Report {
  id: string
  date: string
  short: string
  lab: string
  pages: number
}

export const PERSON = { name: 'Ananya Verma', age: 41, sex: 'Female' }

export const REPORTS: Report[] = [
  { id: 'r1', date: '12 March 2025', short: 'Mar 25', lab: 'Sunrise Diagnostics', pages: 3 },
  { id: 'r2', date: '18 September 2025', short: 'Sep 25', lab: 'CityCare Path Labs', pages: 2 },
  { id: 'r3', date: '9 March 2026', short: 'Mar 26', lab: 'CityCare Path Labs', pages: 2 },
  { id: 'r4', date: '21 November 2026', short: 'Nov 26', lab: 'CityCare Path Labs', pages: 4 },
]

export const RESULTS: LabResult[] = [
  {
    id: 'tsh', name: 'TSH', long: 'Thyroid stimulating hormone', unit: 'µIU/mL',
    low: 0.4, high: 4.5, values: [3.1, 4.2, 5.9, 6.8],
    plain: 'A signal from the pituitary gland that tells the thyroid how hard to work.',
  },
  {
    id: 'hba1c', name: 'HbA1c', long: 'Glycated haemoglobin', unit: '%',
    low: 4.0, high: 5.6, values: [6.1, 5.9, 5.8, 5.6],
    plain: 'Reflects your average blood sugar over roughly the last two to three months.',
  },
  {
    id: 'ldl', name: 'LDL cholesterol', long: 'Low-density lipoprotein', unit: 'mg/dL',
    low: null, high: 100, values: [128, 121, 112, 104],
    plain: 'Cholesterol carried in particles that can build up in artery walls.',
  },
  {
    id: 'vitd', name: 'Vitamin D', long: '25-hydroxy vitamin D', unit: 'ng/mL',
    low: 30, high: 100, values: [14, 22, 31, 36],
    plain: 'Helps the body absorb calcium, which bones need.',
  },
  {
    id: 'hb', name: 'Haemoglobin', long: 'Haemoglobin', unit: 'g/dL',
    low: 12.0, high: 15.5, values: [11.6, 11.9, 12.1, 12.4],
    plain: 'The protein in red blood cells that carries oxygen.',
  },
]

export const result = (id: string) => RESULTS.find((r) => r.id === id)!

export const latest = (r: LabResult) => r.values[r.values.length - 1]

export function position(r: LabResult, value: number): 'above' | 'below' | 'within' {
  if (r.high !== null && value > r.high) return 'above'
  if (r.low !== null && value < r.low) return 'below'
  return 'within'
}

export function rangeText(r: LabResult) {
  if (r.low === null) return `under ${r.high}`
  if (r.high === null) return `over ${r.low}`
  return `${r.low}–${r.high}`
}

export type EventKind = 'report' | 'visit' | 'medicine' | 'note'

export interface TimelineEvent {
  id: string
  date: string
  month: string
  kind: EventKind
  title: string
  detail: string
  /** ids of earlier events this one follows from */
  links: string[]
}

export const TIMELINE: TimelineEvent[] = [
  { id: 'e1', date: '12 Mar 2025', month: 'Mar 2025', kind: 'report', title: 'Annual blood test', detail: 'Vitamin D 14 ng/mL, below the printed range. Haemoglobin 11.6 g/dL.', links: [] },
  { id: 'e2', date: '20 Mar 2025', month: 'Mar 2025', kind: 'visit', title: 'Visit with Dr. Rao', detail: 'Your note: “Discussed vitamin D and diet. Repeat in six months.”', links: ['e1'] },
  { id: 'e3', date: '21 Mar 2025', month: 'Mar 2025', kind: 'medicine', title: 'Vitamin D3 added', detail: 'Added by you from the prescription. MediQora records it and does not advise on it.', links: ['e2'] },
  { id: 'e4', date: '18 Sep 2025', month: 'Sep 2025', kind: 'report', title: 'Six-month repeat', detail: 'Vitamin D 22 ng/mL. TSH 4.2 µIU/mL, within range.', links: ['e2'] },
  { id: 'e5', date: '2 Jan 2026', month: 'Jan 2026', kind: 'note', title: 'Note to self', detail: '“More tired than usual the last few weeks.”', links: [] },
  { id: 'e6', date: '9 Mar 2026', month: 'Mar 2026', kind: 'report', title: 'Annual blood test', detail: 'TSH 5.9 µIU/mL, above the printed range for the first time in your records.', links: ['e4', 'e5'] },
  { id: 'e7', date: '21 Nov 2026', month: 'Nov 2026', kind: 'report', title: 'Latest panel', detail: 'TSH 6.8 µIU/mL. HbA1c 5.6%, at the top of the printed range.', links: ['e6'] },
  { id: 'e8', date: '15 Dec 2026', month: 'Dec 2026', kind: 'visit', title: 'Upcoming visit', detail: 'Visit brief ready, with three questions you chose.', links: ['e7', 'e5'] },
]

export const QUESTIONS = [
  'My TSH has risen across my last four reports. What could be behind that?',
  'Should any further thyroid tests be done, and when?',
  'Could the tiredness I noted in January be related to any of these results?',
  'How often should I repeat HbA1c now?',
]
