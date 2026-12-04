import { useId, useState, type FormEvent } from 'react'

import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { FormField } from '@/features/teacher/components/FormField'
import { teacherInputClass } from '@/features/teacher/components/formStyles'
import type { LessonCreatePayload, TeacherLesson } from '@/features/teacher/types'
import { isApiError } from '@/lib/api/error'

interface TeacherLessonFormProps {
  lesson?: TeacherLesson
  defaultOrder: number
  isSaving: boolean
  onSave: (payload: LessonCreatePayload) => Promise<void>
  onCancel: () => void
}

export function TeacherLessonForm({
  lesson,
  defaultOrder,
  isSaving,
  onSave,
  onCancel,
}: TeacherLessonFormProps) {
  const formId = useId()
  const [title, setTitle] = useState(lesson?.title ?? '')
  const [description, setDescription] = useState(lesson?.description ?? '')
  const [content, setContent] = useState(lesson?.content ?? '')
  const [order, setOrder] = useState(String(lesson?.order ?? defaultOrder))
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (isSaving) return
    setError('')
    const trimmedTitle = title.trim()
    const parsedOrder = Number(order)
    if (trimmedTitle.length < 3 || trimmedTitle.length > 200) {
      setError('Title must be between 3 and 200 characters.')
      return
    }
    if (!Number.isInteger(parsedOrder) || parsedOrder < 1) {
      setError('Order must be an integer of 1 or greater.')
      return
    }
    try {
      await onSave({
        title: trimmedTitle,
        description: description.trim(),
        content: content.trim(),
        order: parsedOrder,
      })
    } catch (caught) {
      setError(
        isApiError(caught)
          ? caught.message
          : 'Unable to save the lesson. Please try again.',
      )
    }
  }

  const invalidTitle = title.trim().length < 3 || title.trim().length > 200
  const parsedOrder = Number(order)
  const invalidOrder = !Number.isInteger(parsedOrder) || parsedOrder < 1
  const titleError = error && invalidTitle ? error : undefined
  const orderError = error && !invalidTitle && invalidOrder ? error : undefined
  const formError = error && !titleError && !orderError ? error : ''

  return (
    <Card>
      <form noValidate onSubmit={handleSubmit} className="space-y-6">
        <div>
          <h2 className="ui-section-title">
            {lesson ? 'Edit lesson' : 'Create lesson'}
          </h2>
          <p className="ui-hint">Add the lesson details and order in the course.</p>
        </div>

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
          <FormField
            label="Order"
            htmlFor={`${formId}-order`}
            hint="Lessons are displayed in ascending order."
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

        <div className="space-y-5 border-t border-border pt-5">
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
          <FormField
            label="Content"
            htmlFor={`${formId}-content`}
            hint="Optional. The backend stores lesson content as plain text."
          >
            <textarea
              id={`${formId}-content`}
              value={content}
              onChange={(event) => setContent(event.target.value)}
              rows={6}
              className={teacherInputClass}
            />
          </FormField>
        </div>

        {formError ? (
          <p role="alert" className="ui-error-banner">
            {formError}
          </p>
        ) : null}

        <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row">
          <Button type="submit" disabled={isSaving}>
            {isSaving ? 'Saving...' : lesson ? 'Save changes' : 'Create lesson'}
          </Button>
          <Button type="button" variant="secondary" onClick={onCancel} disabled={isSaving}>
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  )
}
