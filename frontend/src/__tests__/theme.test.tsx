import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { ThemeToggle } from '../components/ui/ThemeToggle'
import { setTheme } from '../theme'
import { system } from '../test/setup'

describe('theme', () => {
  it('switches between light and dark, labels the action and remembers the choice', async () => {
    document.documentElement.dataset.theme = 'light'
    render(<ThemeToggle />)
    await userEvent.click(screen.getByRole('button', { name: 'Switch to dark mode' }))
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(localStorage.getItem('mediqora-theme')).toBe('dark')
    await userEvent.click(screen.getByRole('button', { name: 'Switch to light mode' }))
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(localStorage.getItem('mediqora-theme')).toBe('light')
  })

  it('shows words as well as the icon when asked', () => {
    document.documentElement.dataset.theme = 'dark'
    render(<ThemeToggle label />)
    expect(screen.getByText('Light mode')).toBeInTheDocument()
  })

  it('follows the system setting until the person chooses', () => {
    document.documentElement.dataset.theme = 'light'
    act(() => system.listeners.forEach((l) => l({ matches: true })))
    expect(document.documentElement.dataset.theme).toBe('dark')
    setTheme('light') // a manual choice from now on
    act(() => system.listeners.forEach((l) => l({ matches: true })))
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('updates the browser bar colour', () => {
    document.head.innerHTML = '<meta name="theme-color" content="#fadbce">'
    setTheme('dark')
    expect(document.querySelector('meta[name=theme-color]')).toHaveAttribute('content', '#170f1e')
  })
})
