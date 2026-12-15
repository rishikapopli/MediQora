import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MyTrends } from '../components/app/Mine'

const point = (date: string, value: number, status = 'in_range') => ({ date, value, unit: 'g/dL', status, low: 12, high: 15.5 })
const reply = {
  summary: { reports: 4, dated: 3, undated: 1, tracked: 2, outside: 1 },
  tests: { Haemoglobin: [point('2026-01-01', 10.8, 'low'), point('2026-06-01', 10.2, 'low')], Platelets: [point('2026-01-01', 250), point('2026-06-01', 260)] },
}
afterEach(() => vi.restoreAllMocks())

describe('trends', () => {
  it('shows the counts, a line for each test, and can show only those outside the range', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify(reply), { status: 200, headers: { 'content-type': 'application/json' } }))
    render(<MyTrends />)
    expect(await screen.findByText('Haemoglobin')).toBeInTheDocument()
    expect(screen.getByText('Tests tracked')).toBeInTheDocument()
    expect(screen.getAllByRole('img').length).toBe(2)
    await userEvent.click(screen.getByRole('button', { name: /Outside range \(1\)/ }))
    expect(screen.queryByText('Platelets')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /All tests \(2\)/ }))
    expect(screen.getByText('Platelets')).toBeInTheDocument()
  })

  it('says why it is empty and uses the chosen language', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({ tests: {}, summary: { reports: 1, dated: 1, undated: 0, tracked: 0, outside: 0 } }), { status: 200, headers: { 'content-type': 'application/json' } }))
    render(<MyTrends lang="hi" />)
    await waitFor(() => expect(screen.getByText(/अलग-अलग तारीख़ की दो रिपोर्टों/)).toBeInTheDocument())
  })
})
