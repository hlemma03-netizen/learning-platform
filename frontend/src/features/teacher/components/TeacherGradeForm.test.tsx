import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { TeacherGradeForm } from '@/features/teacher/components/TeacherGradeForm'

describe('TeacherGradeForm', () => {
  it('rejects a decimal score without saving', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined)
    const user = userEvent.setup()
    render(
      <TeacherGradeForm maxPoints={10} isSaving={false} onSave={onSave} />,
    )

    const input = screen.getByLabelText('Points')
    await user.clear(input)
    await user.type(input, '0.5')
    await user.click(screen.getByRole('button', { name: 'Save grade' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Enter a whole number of points from 0 to 10.',
    )
    expect(onSave).not.toHaveBeenCalled()
  })

  it('sends an integer score as a number', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined)
    const user = userEvent.setup()
    render(
      <TeacherGradeForm maxPoints={10} isSaving={false} onSave={onSave} />,
    )

    const input = screen.getByLabelText('Points')
    await user.clear(input)
    await user.type(input, '7')
    await user.click(screen.getByRole('button', { name: 'Save grade' }))

    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith({
        isCorrect: false,
        pointsAwarded: 7,
      }),
    )
  })

  it('rejects an empty score without saving', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined)
    const user = userEvent.setup()
    render(
      <TeacherGradeForm maxPoints={10} isSaving={false} onSave={onSave} />,
    )

    await user.clear(screen.getByLabelText('Points'))
    await user.click(screen.getByRole('button', { name: 'Save grade' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Enter a whole number of points from 0 to 10.',
    )
    expect(onSave).not.toHaveBeenCalled()
  })

  it('syncs the local score when maxPoints changes', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined)
    const { rerender } = render(
      <TeacherGradeForm maxPoints={10} isSaving={false} onSave={onSave} />,
    )

    expect(screen.getByLabelText('Points')).toHaveValue(10)

    rerender(<TeacherGradeForm maxPoints={4} isSaving={false} onSave={onSave} />)

    await waitFor(() => expect(screen.getByLabelText('Points')).toHaveValue(4))
  })
})
