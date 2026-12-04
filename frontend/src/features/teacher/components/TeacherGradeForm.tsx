import { useId, useState, type FormEvent } from 'react'

import { Button } from '@/components/ui/Button'
import { teacherInputClass } from '@/features/teacher/components/formStyles'
import type { AnswerGradePayload } from '@/features/teacher/types'
import { isApiError } from '@/lib/api/error'

interface TeacherGradeFormProps {
  maxPoints: number
  isSaving: boolean
  onSave: (payload: AnswerGradePayload) => Promise<void>
}

export function TeacherGradeForm({
  maxPoints,
  isSaving,
  onSave,
}: TeacherGradeFormProps) {
  const fieldId = useId()
  const [isCorrect, setIsCorrect] = useState(false)
  const [score, setScore] = useState({ maxPoints, points: String(maxPoints) })
  const [error, setError] = useState('')

  if (score.maxPoints !== maxPoints) {
    setScore({ maxPoints, points: String(maxPoints) })
  }

  const points = score.points

  function setPoints(value: string) {
    setScore((current) => ({ ...current, points: value }))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (isSaving) return
    setError('')

    const trimmed = points.trim()
    const parsedPoints = trimmed === '' ? Number.NaN : Number.parseInt(points, 10)
    const isValid =
      trimmed !== '' &&
      Number.isFinite(parsedPoints) &&
      String(parsedPoints) === trimmed &&
      parsedPoints >= 0 &&
      parsedPoints <= maxPoints

    if (!isValid) {
      setError(`Enter a whole number of points from 0 to ${maxPoints}.`)
      return
    }

    try {
      await onSave({ isCorrect, pointsAwarded: parsedPoints })
    } catch (caught) {
      setError(
        isApiError(caught)
          ? caught.message
          : 'Unable to save the grade. Please try again.',
      )
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-3 rounded-lg bg-canvas p-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
        <label className="flex items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            checked={isCorrect}
            onChange={(event) => setIsCorrect(event.target.checked)}
            className="accent-brand-700"
          />
          Correct
        </label>
        <div className="w-full sm:w-28">
          <label className="ui-label mb-0" htmlFor={fieldId}>
            Points
          </label>
          <input
            id={fieldId}
            type="number"
            min={0}
            max={maxPoints}
            step={1}
            value={points}
            onChange={(event) => setPoints(event.target.value)}
            className={teacherInputClass}
          />
        </div>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Save grade'}
        </Button>
      </div>
      {error ? (
        <p role="alert" className="ui-error-text">
          {error}
        </p>
      ) : null}
    </form>
  )
}
