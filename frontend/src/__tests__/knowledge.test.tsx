import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Glossary } from '../components/app/Glossary'
import { Interactions } from '../components/app/Interactions'
import { Medicines } from '../components/app/Medicines'
import { Research } from '../components/app/Research'
import { Save } from '../components/app/lib'
import { mockApi } from '../test/mockApi'

const person = { name: 'Asha', lang: 'en' as const, own: [] }
const props = { person, setPerson: () => {} }
const library = { 'GET /library/search': { items: [] }, 'GET /library/viewed': { items: [] }, 'POST /library': { ref: 'x', title: 'x', note: '' } }
const term = { id: 'tsh', term: 'TSH', full: 'Thyroid stimulating hormone', aka: [], type: 'test', category: 'blood', say: '', hi: 'टीएसएच', pa: 'ਟੀਐਸਐਚ', meaning: { en: 'A hormone that controls the thyroid.', hi: 'हिन्दी', pa: 'ਪੰਜਾਬੀ' } }

describe('glossary', () => {
  it('searches and lists matching words', async () => {
    const calls = mockApi({ ...library, 'GET /glossary/topics': { topics: [] }, 'GET /glossary': { terms: [term], suggestions: [], categories: { blood: 'Blood' }, types: { test: 'Test' } } })
    render(<Glossary {...props} />)
    expect(await screen.findByText('A hormone that controls the thyroid.')).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText(/Search words/), 'tsh{enter}')
    await waitFor(() => expect(calls.some((c) => c.path.startsWith('/glossary?q=tsh'))).toBe(true))
  })

  it('shows only the chosen language, with a voice button, and the selector changes it', async () => {
    mockApi({ ...library, 'GET /status': { text: [], voice: false, sms: 'console' }, 'GET /glossary/topics': { topics: [] }, 'GET /glossary': { terms: [term], suggestions: [], categories: {}, types: {} } })
    const setPerson = vi.fn()
    location.hash = '#/app/glossary'
    const { rerender } = render(<Glossary person={person} setPerson={setPerson} />)
    expect(await screen.findByText('A hormone that controls the thyroid.')).toBeInTheDocument()
    expect(screen.getByText('TSH')).toBeInTheDocument()
    expect(screen.queryByText('टीएसएच')).not.toBeInTheDocument()  // not the Hindi or Punjabi names
    expect(screen.queryByText('ਟੀਐਸਐਚ')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Listen/ })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'हिन्दी' }))
    expect(setPerson).toHaveBeenCalled()
    rerender(<Glossary person={{ ...person, lang: 'hi' }} setPerson={setPerson} />)
    expect(await screen.findByText('टीएसएच')).toBeInTheDocument()
    expect(screen.queryByText('TSH')).not.toBeInTheDocument()
    expect(screen.queryByText('A hormone that controls the thyroid.')).not.toBeInTheDocument()  // the meaning is Hindi now
  })

  it('shows the backend message and a retry when the word list cannot load', async () => {
    mockApi({ ...library, 'GET /glossary': { status: 401, body: { error: 'Please log in.' } } })
    render(<Glossary {...props} />)
    expect(await screen.findByText('Please log in.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })
})

describe('medicines', () => {
  it('shows a loading note, then real results from the source', async () => {
    mockApi({ ...library, 'GET /medicines': { results: [{ rxcui: '161', name: 'paracetamol (acetaminophen)', note: 'ingredient' }], suggestions: [], page: 1, more: false, source: 'RxNorm, US National Library of Medicine' } })
    location.hash = '#/app/medicines'
    render(<Medicines {...props} />)
    await userEvent.type(screen.getByLabelText('Search medicines'), 'paracetamol{enter}')
    expect(await screen.findByText(/paracetamol \(acetaminophen\)/)).toBeInTheDocument()
  })

  it('explains that Indian brand names are not recognised when nothing matches', async () => {
    mockApi({ ...library, 'GET /medicines': { results: [], suggestions: [], page: 1, more: false, source: 'RxNorm' } })
    location.hash = '#/app/medicines'
    render(<Medicines {...props} />)
    await userEvent.type(screen.getByLabelText('Search medicines'), 'Dolo{enter}')
    expect(await screen.findByText(/Nothing matched/)).toBeInTheDocument()
  })

  it('shows the rate-limit message from the server', async () => {
    mockApi({ ...library, 'GET /medicines': { status: 429, body: { error: 'Too many searches. Please wait a few minutes.' } } })
    location.hash = '#/app/medicines'
    render(<Medicines {...props} />)
    await userEvent.type(screen.getByLabelText('Search medicines'), 'warfarin{enter}')
    expect(await screen.findByRole('alert')).toHaveTextContent('Too many searches')
  })
})

describe('interactions', () => {
  const check = {
    identified: [{ asked: 'warfarin', rxcui: '11289', name: 'warfarin', ingredients: ['warfarin'], has_label: true }, { asked: 'aspirin', rxcui: '1191', name: 'aspirin', ingredients: ['aspirin'], has_label: true }],
    unidentified: [], notes: [], note: 'This only reads the labels. It does not replace your pharmacist.',
    pairs: [{ between: ['warfarin', 'aspirin'], status: 'known', explanation: 'The warfarin label names aspirin.', same_ingredient: [], evidence: [{ section: 'Drug interactions', quote: 'Aspirin increases bleeding risk.', label_of: 'warfarin' }], sources: [{ title: 'DailyMed', url: 'https://dailymed.nlm.nih.gov/' }] }],
  }

  it('checks the example and quotes the label as evidence', async () => {
    const calls = mockApi({ 'POST /interactions': check })
    render(<Interactions />)
    await userEvent.click(screen.getByRole('button', { name: /Try an example/ }))
    expect(await screen.findByText('Warned about together')).toBeInTheDocument()
    expect(screen.getByText(/Aspirin increases bleeding risk/)).toBeInTheDocument()
    expect(calls[0].body).toEqual({ medicines: ['warfarin', 'aspirin'], conditions: [] })
  })

  it('asks for at least one medicine and does not call the server', async () => {
    const calls = mockApi({})
    render(<Interactions />)
    await userEvent.click(screen.getByRole('button', { name: 'Check' }))
    expect(await screen.findByText('Enter at least one medicine.')).toBeInTheDocument()
    expect(calls).toHaveLength(0)
  })

  it('reports an unreachable server instead of failing silently', async () => {
    mockApi({ 'POST /interactions': { status: 503, body: { error: 'The medicine source did not answer.' } } })
    render(<Interactions />)
    await userEvent.click(screen.getByRole('button', { name: /Try an example/ }))
    expect(await screen.findByText('The medicine source did not answer.')).toBeInTheDocument()
  })
})

describe('research', () => {
  const paper = { id: '1', title: 'Vitamin D deficiency in India: a review', date: '2023 Mar', journal: 'African Health Sciences', doi: null, url: 'https://pubmed.ncbi.nlm.nih.gov/1/', retracted: false, kind: { key: 'review', label: 'Review', shows: 'a summary of studies', limits: 'depends on the studies' }, abstract: 'We reviewed studies.', summary: '', summary_is: '' }

  it('retrieves publications with a link to the original', async () => {
    const calls = mockApi({ ...library, 'GET /research/papers': { results: [paper], total: 1, page: 1, more: false, source: 'PubMed' } })
    render(<Research {...props} />)
    await userEvent.type(screen.getByLabelText('Medicine or medical topic'), 'vitamin D{enter}')
    expect(await screen.findByText('Vitamin D deficiency in India: a review')).toBeInTheDocument()
    expect(calls.some((c) => c.path.includes('/research/papers?q=vitamin%20D'))).toBe(true)
  })
})

describe('saved items', () => {
  it('saves and removes an item, remembering which is which', async () => {
    const calls = mockApi({ 'GET /library/term': { items: [] }, 'POST /library/term': { ref: 'tsh', title: 'TSH', note: '' }, 'DELETE /library/term': { ok: true } })
    render(<Save kind="term" item={{ ref: 'tsh', title: 'TSH', note: '' }} />)
    const button = await screen.findByRole('button', { name: 'Save' })
    await userEvent.click(button)
    expect(await screen.findByRole('button', { name: 'Saved' })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(screen.getByRole('button', { name: 'Saved' }))
    expect(await screen.findByRole('button', { name: 'Save' })).toBeInTheDocument()
    expect(calls.map((c) => c.method)).toEqual(['GET', 'POST', 'DELETE'])
  })

  it('shows an error and does not pretend it saved', async () => {
    mockApi({ 'GET /library/term': { items: [] }, 'POST /library/term': { status: 401, body: { error: 'Please log in.' } } })
    render(<Save kind="term" item={{ ref: 'tsh', title: 'TSH', note: '' }} />)
    await userEvent.click(await screen.findByRole('button', { name: 'Save' }))
    expect(await screen.findByText('Please log in.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-pressed', 'false')
  })
})
