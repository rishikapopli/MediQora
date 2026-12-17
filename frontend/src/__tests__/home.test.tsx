import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Home } from '../components/app/Home'
import { mockApi } from '../test/mockApi'

const person = { name: 'Asha', lang: 'en' as const, own: ['Is this serious?'] }
const report = { id: 'r1', added: 1_700_000_000, report_date: '2026-11-14', doc_type: 'blood', text: '', results: [{ test: 'TSH' }, { test: 'Hb' }], ai: {} }
const analysis = { results: [{ test: 'TSH', value: 6.8, unit: 'µIU/mL', low: 0.4, high: 4.5, status: 'high' }, { test: 'Hb', value: 13, unit: 'g/dL', low: 12, high: 16, status: 'in_range' }], counts: { low: 0, high: 1, in_range: 1, no_range: 0, check: 0 }, questions: [], note: '' }
const common = { 'GET /trends': { tests: {}, summary: { reports: 1, dated: 1, undated: 0, tracked: 2, outside: 1 } }, 'GET /library/viewed': { items: [{ ref: '#/app/glossary/tsh', title: 'TSH', note: 'term' }] } }

describe('home', () => {
  it('summarises the latest document, with ways into every part', async () => {
    mockApi({ ...common, 'GET /reports/r1/analysis': analysis, 'GET /reports': { reports: [report] } })
    render(<Home person={person} setPerson={() => {}} />)
    expect(await screen.findByRole('heading', { name: /Blood report · 14 November 2026/ })).toBeInTheDocument()
    expect(await screen.findByText(/TSH: High/)).toBeInTheDocument()
    for (const name of ['Trends', 'Medicines', 'Glossary', 'Questions']) expect(screen.getByRole('link', { name: new RegExp(name) })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'TSH' })).toHaveAttribute('href', '#/app/glossary/tsh')
    expect(screen.getByText('Your questions').nextSibling).toHaveTextContent('1')
  })

  it('guides a new person and has the upload box right there', async () => {
    mockApi({ ...common, 'GET /reports': { reports: [] } })
    render(<Home person={person} setPerson={() => {}} />)
    expect(await screen.findByText('No documents yet')).toBeInTheDocument()
    expect(screen.getByLabelText(/Add a document/)).toBeInTheDocument()
  })

  it('uploads here, keeps the pregnancy choice tucked away, and hands the document to Reports', async () => {
    sessionStorage.clear()
    location.hash = '#/app'
    const calls = mockApi({ ...common, 'GET /reports': { reports: [] }, 'POST /reports': report })
    render(<Home person={person} setPerson={() => {}} />)
    await screen.findByText('No documents yet')
    expect((screen.getByText('More details (optional)').closest('details') as HTMLDetailsElement).open).toBe(false)
    await userEvent.click(screen.getByText('More details (optional)'))
    await userEvent.selectOptions(screen.getByLabelText('Pregnant?'), 'yes')
    await userEvent.upload(screen.getByLabelText(/Add a document/), new File(['%PDF-1.4'], 'r.pdf', { type: 'application/pdf' }))
    await waitFor(() => expect(calls.some((c) => c.method === 'POST' && c.path === '/reports?type=auto&pregnant=yes')).toBe(true))
    await waitFor(() => expect(location.hash).toBe('#/app/reports'))
    expect(sessionStorage.getItem('mq-open-id')).toBe('r1')
  })

  it('shows why a file could not be read', async () => {
    mockApi({ ...common, 'GET /reports': { reports: [] }, 'POST /reports': { status: 422, body: { error: 'No text could be read from that file. Handwriting is not supported; try a clear printed page.' } } })
    render(<Home person={person} setPerson={() => {}} />)
    await screen.findByText('No documents yet')
    await userEvent.upload(screen.getByLabelText(/Add a document/), new File(['x'], 'scan.png', { type: 'image/png' }))
    expect(await screen.findByText(/Handwriting is not supported/)).toBeInTheDocument()
  })
})
