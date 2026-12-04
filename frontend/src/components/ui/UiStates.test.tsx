import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'

import { EmptyState } from './EmptyState'
import { ErrorState } from './ErrorState'
import { LoadingState } from './LoadingState'
import { NotFoundState } from './NotFoundState'

describe('UI states', () => {
  it('renders loading state', () => {
    render(<LoadingState label="Loading data" />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading data...')
  })

  it('renders error state', () => {
    render(<ErrorState message="Failed" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Failed')
  })

  it('renders empty state', () => {
    render(<EmptyState title="Empty" message="Nothing here" />)
    expect(screen.getByRole('heading', { name: 'Empty' })).toBeInTheDocument()
  })

  it('renders not found state', () => {
    render(
      <MemoryRouter>
        <NotFoundState />
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  })
})
