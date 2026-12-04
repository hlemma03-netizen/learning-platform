import { useId, useState, type FormEvent } from 'react'

import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { FormField } from '@/features/teacher/components/FormField'
import { teacherInputClass } from '@/features/teacher/components/formStyles'
import type {
  QuestionCreatePayload,
  TeacherQuestionType,
} from '@/features/teacher/types'
import { isApiError } from '@/lib/api/error'

interface TeacherQuestionFormProps {
  defaultOrder: number
  isSaving: boolean
  onSave: (payload: QuestionCreatePayload) => Promise<void>
  onCancel: () => void
}

const questionTypes: { value: TeacherQuestionType; label: string }[] = [
  { value: 'multiple_choice', label: 'Multiple choice' },
  { value: 'true_false', label: 'True / false' },
  { value: 'short_answer', label: 'Short answer' },
]

export function TeacherQuestionForm({
  defaultOrder,
  isSaving,
  onSave,
  onCancel,
}: TeacherQuestionFormProps) {
  const formId = useId()
  const [questionText, setQuestionText] = useState('')
  const [questionType, setQuestionType] =
    useState<TeacherQuestionType>('multiple_choice')
  const [points, setPoints] = useState('1')
  const [order, setOrder] = useState(String(defaultOrder))
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (isSaving) return
    setError('')
    const trimmedText = questionText.trim()
    const parsedPoints = Number(points)
    const parsedOrder = Number(order)
    if (!trimmedText) {
      setError('Question text is required.')
      return
    }
    if (!Number.isInteger(parsedPoints) || parsedPoints < 1) {
      setError('Points must be an integer of 1 or greater.')
      return
    }
    if (!Number.isInteger(parsedOrder) || parsedOrder < 1) {
      setError('Order must be an integer of 1 or greater.')
      return
    }
    try {
      await onSave({
        questionText: trimmedText,
        questionType,
        points: parsedPoints,
        order: parsedOrder,
      })
    } catch (caught) {
      setError(
        isApiError(caught)
          ? caught.message
          : 'Unable to save the question. Please try again.',
      )
    }
  }

  const invalidText = !questionText.trim()
  const parsedPoints = Number(points)
  const parsedOrder = Number(order)
  const invalidPoints = !Number.isInteger(parsedPoints) || parsedPoints < 1
  const invalidOrder = !Number.isInteger(parsedOrder) || parsedOrder < 1
  const textError = error && invalidText ? error : undefined
  const pointsError = error && !invalidText && invalidPoints ? error : undefined
  const orderError =
    error && !invalidText && !invalidPoints && invalidOrder ? error : undefined
  const formError =
    error && !textError && !pointsError && !orderError ? error : ''

  return (
    <Card>
      <form noValidate onSubmit={handleSubmit} className="space-y-6">
        <div>
          <h2 className="ui-section-title">Add question</h2>
          <p className="ui-hint">Write the prompt, then choose how it is scored.</p>
        </div>

        <div className="space-y-5">
          <FormField label="Question" htmlFor={`${formId}-text`} error={textError}>
            <textarea
              id={`${formId}-text`}
              value={questionText}
              onChange={(event) => setQuestionText(event.target.value)}
              rows={2}
              className={teacherInputClass}
            />
          </FormField>
          <div className="grid gap-5 sm:grid-cols-3">
            <FormField label="Type" htmlFor={`${formId}-type`}>
              <select
                id={`${formId}-type`}
                value={questionType}
                onChange={(event) =>
                  setQuestionType(event.target.value as TeacherQuestionType)
                }
                className={teacherInputClass}
              >
                {questionTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField
              label="Points"
              htmlFor={`${formId}-points`}
              hint="At least 1."
              error={pointsError}
            >
              <input
                id={`${formId}-points`}
                type="number"
                min={1}
                value={points}
                onChange={(event) => setPoints(event.target.value)}
                className={teacherInputClass}
              />
            </FormField>
            <FormField
              label="Order"
              htmlFor={`${formId}-order`}
              hint="Display position."
              error={orderError}
            >
              <input
                id={`${formId}-order`}
                type="number"
                min={1}
                value={order}
                onChange={(event) => setOrder(event.target.value)}
                className={teacherInputClass}
              />
            </FormField>
          </div>
        </div>

        {formError ? (
          <p role="alert" className="ui-error-banner">
            {formError}
          </p>
        ) : null}

        <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row">
          <Button type="submit" disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Add question'}
          </Button>
          <Button type="button" variant="secondary" onClick={onCancel} disabled={isSaving}>
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  )
}
