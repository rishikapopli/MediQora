import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { MyReports } from '../components/app/Mine'
import { range, reasons, ResultCard } from '../components/app/ResultCard'
import type { Report, Result } from '../api'
import { mockApi } from '../test/mockApi'

const person = { name: 'Asha', lang: 'en' as const, own: [] }
const result = (over: Partial<Result> = {}): Result => ({
  test: 'TSH', value: 6.8, unit: 'µIU/mL', low: 0.4, high: 4.5, status: 'high', urgent: false, review: [], confirmed: false,
  change: null, related: [], not_on_report: [], ...over,
})
const report = (over: Partial<Report> = {}): Report => ({
  id: 'r1', added: 1_700_000_000, report_date: '2026-11-14', doc_type: 'blood', text: '', results: [{ test: 'TSH' }], ai: {}, ...over,
})
const analysis = (results: Result[]) => ({ results, counts: { low: 0, high: 1, in_range: 0, no_range: 0, check: 0 }, questions: [], note: 'Compared with the range printed by your lab.' })

describe('result card', () => {
  it('keeps the original value, unit and printed range', () => {
    render(<ResultCard r={result()} lang="en" onConfirm={() => {}} />)
    expect(screen.getByText('6.8')).toBeInTheDocument()
    expect(screen.getByText('µIU/mL')).toBeInTheDocument()
    expect(screen.getByText(/Lab’s reference range: 0.4–4.5/)).toBeInTheDocument()
    expect(screen.getByText('High')).toBeInTheDocument()
  })

  it('explains in plain words why a value was not trusted, and asks for the paper value', async () => {
    const onConfirm = vi.fn()
    render(<ResultCard r={result({ status: 'check', review: ['second reader did not confirm the value', 'unit missing or unexpected'] })} lang="en" onConfirm={onConfirm} />)
    expect(screen.getByText(/did not both agree on this number/)).toBeInTheDocument()
    expect(screen.getByText(/unit was missing/)).toBeInTheDocument()
    expect(screen.getByText('Unable to determine')).toBeInTheDocument()
    const field = screen.getByLabelText(/Read from your paper/)
    await userEvent.clear(field)
    await userEvent.type(field, '6.4')
    await userEvent.click(screen.getByRole('button', { name: 'This is right' }))
    expect(onConfirm).toHaveBeenCalledWith('TSH', '6.4')
  })

  it('says when you checked the number yourself', () => {
    render(<ResultCard r={result({ confirmed: true })} lang="en" onConfirm={() => {}} />)
    expect(screen.getByText(/Checked by you against your paper report/)).toBeInTheDocument()
  })

  it('warns about a far-out value and links to the glossary', () => {
    render(<ResultCard r={result({ urgent: true })} lang="en" onConfirm={() => {}} term={{ id: 'tsh', term: 'TSH' }} />)
    expect(screen.getByText(/far outside the usual range/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Read about TSH' })).toHaveAttribute('href', '#/app/glossary/tsh')
  })

  it('describes ranges with only one limit', () => {
    expect(range(null, 200)).toBe('up to 200')
    expect(range(40, null)).toBe('40 or more')
    expect(range(null, null)).toBe('not printed')
  })

  it('never shows a raw technical reason', () => {
    expect(reasons(['something unforeseen'])).toEqual(['It was not read clearly.'])
    expect(reasons(['far above the range', 'far below the range'])).toHaveLength(1)
  })
})

describe('my reports', () => {
  const routes = (reports: Report[], analysed = analysis([result()])) => ({
    'GET /reports/r1/analysis': analysed, 'GET /reports/r1/context': { links: {}, patterns: [], note: '' },
    'GET /reports/r1/preview': { status: 404, body: { error: 'No preview' } },
    'GET /reports': { reports }, 'GET /status': { text: ['gemini'], voice: false, sms: 'console' },
    'GET /glossary': { terms: [], suggestions: [], categories: {}, types: {} },
  })

  it('shows the empty state, then reads an uploaded file and selects it', async () => {
    const calls = mockApi({ ...routes([]), 'POST /reports': report() })
    render(<MyReports person={person} setPerson={() => {}} greet />)
    expect(await screen.findByText(/No documents yet/)).toBeInTheDocument()
    const file = new File(['%PDF-1.4'], 'report.pdf', { type: 'application/pdf' })
    await userEvent.upload(screen.getByLabelText(/Add a document/), file)
    await waitFor(() => expect(calls.some((c) => c.method === 'POST' && c.path.startsWith('/reports?type=auto'))).toBe(true))
  })

  it('keeps the pregnancy and type choices tucked away until asked for, and sends them when set', async () => {
    const calls = mockApi({ ...routes([]), 'POST /reports': report() })
    render(<MyReports person={person} setPerson={() => {}} greet />)
    await screen.findByText(/No documents yet/)
    const details = screen.getByText('More details (optional)').closest('details')!
    expect(details.open).toBe(false)
    await userEvent.click(screen.getByText('More details (optional)'))
    await userEvent.selectOptions(screen.getByLabelText('Pregnant?'), 'yes')
    await userEvent.upload(screen.getByLabelText(/Add a document/), new File(['%PDF-1.4'], 'r.pdf', { type: 'application/pdf' }))
    await waitFor(() => expect(calls.some((c) => c.method === 'POST' && c.path === '/reports?type=auto&pregnant=yes')).toBe(true))
  })

  it('shows the problem when a file cannot be read', async () => {
    mockApi({ ...routes([]), 'POST /reports': { status: 422, body: { error: 'No text could be read from that file. Handwriting is not supported; try a clear printed page.' } } })
    render(<MyReports person={person} setPerson={() => {}} greet />)
    await screen.findByText(/No documents yet/)
    await userEvent.upload(screen.getByLabelText(/Add a document/), new File(['x'], 'scan.png', { type: 'image/png' }))
    expect(await screen.findByText(/Handwriting is not supported/)).toBeInTheDocument()
  })

  it('shows loading, then the report with its results and a preview error that does not break the page', async () => {
    mockApi(routes([report()]))
    render(<MyReports person={person} setPerson={() => {}} greet={false} />)
    expect(screen.getByText('Loading your documents…')).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'TSH' })).toBeInTheDocument()
    expect(await screen.findByText(/preview could not be shown/i)).toBeInTheDocument()
  })

  it('sends a corrected value and reloads the analysis', async () => {
    let confirmed = false
    const calls = mockApi({
      ...routes([report()]),
      'GET /reports/r1/analysis': () => analysis([result({ status: confirmed ? 'high' : 'check', review: confirmed ? [] : ['more than one number on the line'], confirmed })]),
      'PATCH /reports/r1': () => ((confirmed = true), report()),
    })
    render(<MyReports person={person} setPerson={() => {}} greet={false} />)
    const card = (await screen.findByRole('heading', { name: 'TSH' })).closest('article')!
    expect(within(card).getByText(/more than one number/)).toBeInTheDocument()
    await userEvent.click(within(card).getByRole('button', { name: 'This is right' }))
    await waitFor(() => expect(calls.find((c) => c.method === 'PATCH')?.body).toEqual({ results: [{ test: 'TSH', value: 6.8 }] }))
    expect(await screen.findByText(/Checked by you/)).toBeInTheDocument()
  })

  it('says AI is off when the server has no key', async () => {
    mockApi({ ...routes([report()]), 'GET /status': { text: [], voice: false } })
    render(<MyReports person={person} setPerson={() => {}} greet />)
    expect(await screen.findByText(/AI explanations and translation are off/)).toBeInTheDocument()
  })
})

describe('words around a result in each language', () => {
  it('shows the status and range in Hindi and Punjabi, and keeps the test name as printed', () => {
    render(<ResultCard r={result({ status: 'low', test: 'Haemoglobin', low: 12, high: 15.5 })} lang="hi" onConfirm={vi.fn()} />)
    expect(screen.getByText('Haemoglobin')).toBeInTheDocument()
    expect(screen.getByText('कम')).toBeInTheDocument()
    expect(screen.getByText(/लैब की संदर्भ सीमा/)).toBeInTheDocument()
    expect(range(null, 200, 'pa')).toBe('200 ਤੱਕ')
  })
})
