import { useId, useState, type FormEvent } from 'react'

import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { FormField } from '@/features/teacher/components/FormField'
import { teacherInputClass } from '@/features/teacher/components/formStyles'
import type { QuizCreatePayload, TeacherLesson, TeacherQuiz } from '@/features/teacher/types'
import { isApiError } from '@/lib/api/error'

interface TeacherQuizFormProps {
  quiz?: TeacherQuiz
  lessons: TeacherLesson[]
  isSaving: boolean
  hasAttempts?: boolean
  onSave: (payload: QuizCreatePayload) => Promise<void>
  onCancel: () => void
}

export function TeacherQuizForm({
  quiz,
  lessons,
  isSaving,
  hasAttempts = false,
  onSave,
  onCancel,
}: TeacherQuizFormProps) {
  const formId = useId()
  const [title, setTitle] = useState(quiz?.title ?? '')
  const [description, setDescription] = useState(quiz?.description ?? '')
  const [lessonId, setLessonId] = useState(quiz?.lessonId ?? '')
  const [timeLimit, setTimeLimit] = useState(
    quiz?.timeLimitMinutes === null || quiz?.timeLimitMinutes === undefined
      ? ''
      : String(quiz.timeLimitMinutes),
  )
  const [maxAttempts, setMaxAttempts] = useState(String(quiz?.maxAttempts ?? 1))
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (isSaving) return
    setError('')
    const trimmedTitle = title.trim()
    const parsedAttempts = Number(maxAttempts)
    const parsedTimeLimit = timeLimit.trim() === '' ? null : Number(timeLimit)
    if (trimmedTitle.length < 3 || trimmedTitle.length > 200) {
      setError('Title must be between 3 and 200 characters.')
      return
    }
    if (!Number.isInteger(parsedAttempts) || parsedAttempts < 1) {
      setError('Maximum attempts must be an integer of 1 or greater.')
      return
    }
    if (
      parsedTimeLimit !== null &&
      (!Number.isInteger(parsedTimeLimit) || parsedTimeLimit < 1)
    ) {
      setError('Time limit must be blank or an integer of 1 or greater.')
      return
    }
    try {
      await onSave({
        title: trimmedTitle,
        description: description.trim(),
        lessonId: lessonId || null,
        timeLimitMinutes: parsedTimeLimit,
        maxAttempts: parsedAttempts,
      })
    } catch (caught) {
      setError(
        isApiError(caught)
          ? caught.message
          : 'Unable to save the quiz. Please try again.',
      )
    }
  }

  const invalidTitle = title.trim().length < 3 || title.trim().length > 200
  const parsedAttempts = Number(maxAttempts)
  const parsedTimeLimit = timeLimit.trim() === '' ? null : Number(timeLimit)
  const invalidAttempts = !Number.isInteger(parsedAttempts) || parsedAttempts < 1
  const invalidTimeLimit =
    parsedTimeLimit !== null &&
    (!Number.isInteger(parsedTimeLimit) || parsedTimeLimit < 1)
  const titleError = error && invalidTitle ? error : undefined
  const attemptsError = error && !invalidTitle && invalidAttempts ? error : undefined
  const timeLimitError =
    error && !invalidTitle && !invalidAttempts && invalidTimeLimit ? error : undefined
  const formError =
    error && !titleError && !attemptsError && !timeLimitError ? error : ''

  return (
    <Card>
      <form noValidate onSubmit={handleSubmit} className="space-y-6">
        <div>
          <h2 className="ui-section-title">{quiz ? 'Edit quiz' : 'Create quiz'}</h2>
          <p className="ui-hint">Configure how students will take this assessment.</p>
        </div>

        <div className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              label="Title"
              htmlFor={`${formId}-title`}
              hint="Use between 3 and 200 characters."
              error={titleError}
            >
              <input
                id={`${formId}-title`}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className={teacherInputClass}
              />
            </FormField>
            <FormField label="Lesson" htmlFor={`${formId}-lesson`} hint="Optional.">
              <select
                id={`${formId}-lesson`}
                value={lessonId}
                onChange={(event) => setLessonId(event.target.value)}
                className={teacherInputClass}
              >
                <option value="">No lesson</option>
                {lessons.map((lesson) => (
                  <option key={lesson.id} value={lesson.id}>
                    {lesson.order}. {lesson.title}
                  </option>
                ))}
              </select>
            </FormField>
          </div>
          <FormField
            label="Description"
            htmlFor={`${formId}-description`}
            hint="Optional. Plain text only."
          >
            <textarea
              id={`${formId}-description`}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={2}
              className={teacherInputClass}
            />
          </FormField>
        </div>

        <div className="space-y-5 border-t border-border pt-5">
          <p className="text-sm font-semibold text-ink">Attempt rules</p>
          {hasAttempts ? (
            <p role="status" className="ui-subtle-panel text-sm text-muted-strong">
              These settings are locked because students have already started this quiz.
            </p>
          ) : null}
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              label="Time limit (minutes)"
              htmlFor={`${formId}-time-limit`}
              hint={
                hasAttempts
                  ? 'Locked while attempts exist.'
                  : 'Optional. Leave blank for no limit.'
              }
              error={timeLimitError}
            >
              <input
                id={`${formId}-time-limit`}
                type="number"
                min={1}
                value={timeLimit}
                onChange={(event) => setTimeLimit(event.target.value)}
                className={teacherInputClass}
                disabled={hasAttempts}
              />
            </FormField>
            <FormField
              label="Maximum attempts"
              htmlFor={`${formId}-max-attempts`}
              hint={hasAttempts ? 'Locked while attempts exist.' : 'Must be at least 1.'}
              error={attemptsError}
            >
              <input
                id={`${formId}-max-attempts`}
                type="number"
                min={1}
                value={maxAttempts}
                onChange={(event) => setMaxAttempts(event.target.value)}
                className={teacherInputClass}
                disabled={hasAttempts}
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
            {isSaving ? 'Saving...' : quiz ? 'Save changes' : 'Create quiz'}
          </Button>
          <Button type="button" variant="secondary" onClick={onCancel} disabled={isSaving}>
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  )
}
