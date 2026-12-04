import { useId, useState, type FormEvent } from 'react'

import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { FormField } from '@/features/teacher/components/FormField'
import { teacherInputClass } from '@/features/teacher/components/formStyles'
import type { OptionCreatePayload } from '@/features/teacher/types'
import { isApiError } from '@/lib/api/error'

interface TeacherOptionFormProps {
  isSaving: boolean
  onSave: (payload: OptionCreatePayload) => Promise<void>
  onCancel: () => void
}

export function TeacherOptionForm({
  isSaving,
  onSave,
  onCancel,
}: TeacherOptionFormProps) {
  const fieldId = useId()
  const [optionText, setOptionText] = useState('')
  const [isCorrect, setIsCorrect] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (isSaving) return
    setError('')
    const trimmedText = optionText.trim()
    if (!trimmedText || trimmedText.length > 500) {
      setError('Option text must be between 1 and 500 characters.')
      return
    }
    try {
      await onSave({ optionText: trimmedText, isCorrect })
    } catch (caught) {
      setError(
        isApiError(caught)
          ? caught.message
          : 'Unable to save the option. Please try again.',
      )
    }
  }

  const invalidText = !optionText.trim() || optionText.trim().length > 500
  const textError = error && invalidText ? error : undefined
  const formError = error && !textError ? error : ''

  return (
    <Card className="bg-canvas">
      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <div>
          <h4 className="text-sm font-semibold text-ink">Add option</h4>
          <p className="ui-hint">Mark the correct answer when one is required.</p>
        </div>

        <div className="space-y-3">
          <FormField label="Option text" htmlFor={fieldId} error={textError}>
            <input
              id={fieldId}
              value={optionText}
              onChange={(event) => setOptionText(event.target.value)}
              className={teacherInputClass}
            />
          </FormField>
          <label className="flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={isCorrect}
              onChange={(event) => setIsCorrect(event.target.checked)}
              className="accent-brand-700"
            />
            Correct answer
          </label>
        </div>

        {formError ? (
          <p role="alert" className="ui-error-banner">
            {formError}
          </p>
        ) : null}

        <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row">
          <Button type="submit" disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Add option'}
          </Button>
          <Button type="button" variant="secondary" onClick={onCancel} disabled={isSaving}>
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  )
}
