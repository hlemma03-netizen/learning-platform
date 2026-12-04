import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { FormField } from '@/features/teacher/components/FormField'

describe('FormField', () => {
  it('generates an id and describes hint and error text', () => {
    render(
      <FormField label="Title" hint="Keep it short" error="Title is required">
        <input />
      </FormField>,
    )

    const input = screen.getByLabelText('Title')
    expect(input.id).toBeTruthy()
    expect(input).toHaveAttribute('aria-invalid', 'true')

    const describedBy = input.getAttribute('aria-describedby')?.split(' ') ?? []
    expect(describedBy).toHaveLength(2)
    expect(document.getElementById(describedBy[0])).toHaveTextContent('Keep it short')
    expect(document.getElementById(describedBy[1])).toHaveTextContent(
      'Title is required',
    )
  })

  it('uses an explicit id and only describes visible hint text', () => {
    render(
      <FormField label="Description" htmlFor="description" hint="Optional">
        <input id="description" />
      </FormField>,
    )

    const input = screen.getByLabelText('Description')
    expect(input).toHaveAttribute('id', 'description')
    expect(input).not.toHaveAttribute('aria-invalid')
    const describedBy = input.getAttribute('aria-describedby')
    expect(describedBy).toBeTruthy()
    expect(document.getElementById(describedBy!)).toHaveTextContent('Optional')
  })
})
