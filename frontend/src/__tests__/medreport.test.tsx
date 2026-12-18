import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Medicines } from '../components/app/Medicines'
import { mockApi } from '../test/mockApi'

const person = { name: 'Asha', lang: 'en' as const, own: [] }
const props = { person, setPerson: () => {} }
const library = { 'GET /library': { items: [] }, 'POST /library': { ref: 'x', title: 'x', note: '' }, 'GET /status': { text: ['gemini'], voice: false, sms: 'off' } }
const medicine = {
  rxcui: '11289', name: 'warfarin', indian_name: null, ingredients: ['warfarin'], classes: ['Vitamin K Antagonist'], brands: ['Coumadin'], products: ['warfarin 5 MG Oral Tablet'],
  manufacturer: 'A Maker', sections: [{ key: 'uses', heading: 'What it is used for (approved indications)', text: 'Prevents clots.', cut: false }],
  source: { title: 'US FDA label: Coumadin', url: 'https://dailymed.nlm.nih.gov/x', date: '2026-01-01', publisher: 'DailyMed, US National Library of Medicine' },
  links: [], india: { status: 'Not verified.', links: [{ title: 'CDSCO', url: 'https://cdsco.gov.in/' }] },
}
const report = {
  lang: 'en', emergency: 'In an emergency call 112 (India), or go to the nearest hospital.', note: 'Written by AI from one US official label.', cut: [],
  facts: { ...medicine, forms: medicine.products, jurisdiction: 'United States (US FDA label)', dosing: { text: 'Dosing is individualised.', cut: false }, indian_name: null },
  report: {
    summary: 'Warfarin helps prevent blood clots.', uses: { conditions: ['Preventing clots.'], symptoms: [] }, how: { simple: 'It slows clotting.', inside_body: ['Fewer clotting factors are made.'] },
    side_effects: { common: ['Bleeding.'], less_common: [], serious: ['Serious bleeding.'], urgent: ['Black stools.'] },
    precautions: { conditions: [], allergies: [], pregnancy_breastfeeding: ['Can harm an unborn baby.'], age: [], liver_kidney: [] },
    interactions: { medicines: [{ with: 'Aspirin', why: 'More bleeding.' }], warnings: [] }, storage: [], faqs: [{ question: 'What is it for?', answer: 'Preventing clots.' }],
  },
  references: { uses: [{ key: 'uses', heading: 'What it is used for' }], how: [], side_effects: [{ key: 'side_effects', heading: 'Side effects' }], precautions: [], interactions: [], storage: [] },
}

describe('medicine report', () => {
  it('writes the report from the label and shows sources, the emergency number and what the label does not say', async () => {
    const calls = mockApi({ ...library, 'GET /medicines/11289': medicine, 'POST /medicines/11289/report': report })
    location.hash = '#/app/medicines/drug/11289'
    render(<Medicines {...props} />)
    await userEvent.click(await screen.findByRole('button', { name: 'Write the report with AI' }))
    expect(await screen.findByText('Warfarin helps prevent blood clots.')).toBeInTheDocument()
    expect(calls.find((c) => c.path === '/medicines/11289/report')?.body).toMatchObject({ allow_ai: true, lang: 'en' })
    expect(screen.getAllByText(/call 112/).length).toBeGreaterThan(1)  // up front and under the urgent signs
    expect(screen.getByText('Black stools.')).toBeInTheDocument()
    expect(screen.getByText('May interact with Aspirin')).toBeInTheDocument()
    expect(screen.getByText('Label text, shown exactly as published (not written by AI)')).toBeInTheDocument()
    const sources = screen.getByRole('region', { name: 'Sources and references' })
    expect(within(sources).getByText(/United States \(US FDA label\)/)).toBeInTheDocument()
    expect(within(sources).getByText(/1 January 2026/)).toBeInTheDocument()
    expect(screen.getAllByText(/does not say. Nothing is shown here rather than guessing/).length).toBeGreaterThan(0)  // empty lists are stated, not filled
  })

  it('answers a question from the label in a floating chat', async () => {
    const calls = mockApi({
      ...library, 'GET /medicines/11289': medicine,
      'POST /medicines/11289/ask': { points: [{ text: 'Bleeding is the most common effect.', sections: ['side_effects'] }], not_covered: [], enough: 'yes', lang: 'en', emergency: 'In an emergency call 112 (India).', note: 'x', used: [{ key: 'side_effects', heading: 'Side effects (adverse reactions)', quote: 'q' }] },
    })
    location.hash = '#/app/medicines/drug/11289'
    render(<Medicines {...props} />)
    await userEvent.click(await screen.findByRole('button', { name: /Ask AI about warfarin/ }))
    await userEvent.type(screen.getByLabelText('Your question'), 'What are the side effects?')
    await userEvent.click(screen.getByRole('button', { name: 'Send question' }))
    expect(await screen.findByText('Bleeding is the most common effect.')).toBeInTheDocument()
    expect(screen.getByText(/From the label’s: Side effects/)).toBeInTheDocument()
    expect(calls.find((c) => c.path === '/medicines/11289/ask')?.body).toMatchObject({ question: 'What are the side effects?', allow_ai: true })
  })

  it('offers an AI suggestion for a brand nothing lists, and says it is a guess', async () => {
    const calls = mockApi({
      ...library, 'GET /medicines?q=Marevan': { results: [], suggestions: [], page: 1, more: false, source: 'RxNorm' },
      'POST /medicines/resolve': { brand: 'Marevan', ingredients: [{ rxcui: '11289', name: 'warfarin' }], unconfirmed: [], sure: false, note: 'An AI guess, not a verified fact.' },
    })
    location.hash = '#/app/medicines/find/Marevan'
    render(<Medicines {...props} />)
    await userEvent.click(await screen.findByRole('button', { name: 'Ask AI for a suggestion' }))
    expect(await screen.findByText('AI suggestion, confirmed as a real ingredient in RxNorm')).toBeInTheDocument()
    expect(screen.getByText(/An AI guess, not a verified fact/)).toBeInTheDocument()
    await waitFor(() => expect(calls.some((c) => c.path === '/medicines/resolve')).toBe(true))
  })
})
