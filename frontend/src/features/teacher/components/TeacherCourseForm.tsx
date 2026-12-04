import { useId, useState, type FormEvent } from 'react'

import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { FormField } from '@/features/teacher/components/FormField'
import { teacherInputClass } from '@/features/teacher/components/formStyles'
import type { CourseCreatePayload, TeacherCourse } from '@/features/teacher/types'
import { isApiError } from '@/lib/api/error'

interface TeacherCourseFormProps {
  course?: TeacherCourse
  isSaving: boolean
  onSave: (payload: CourseCreatePayload) => Promise<void>
  onCancel: () => void
}

export function TeacherCourseForm({
  course,
  isSaving,
  onSave,
  onCancel,
}: TeacherCourseFormProps) {
  const formId = useId()
  const titleId = `${formId}-title`
  const descriptionId = `${formId}-description`
  const [title, setTitle] = useState(course?.title ?? '')
  const [description, setDescription] = useState(course?.description ?? '')
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (isSaving) return
    setError('')
    const trimmedTitle = title.trim()
    if (trimmedTitle.length < 3 || trimmedTitle.length > 200) {
      setError('Title must be between 3 and 200 characters.')
      return
    }
    try {
      await onSave({ title: trimmedTitle, description: description.trim() })
    } catch (caught) {
      setError(
        isApiError(caught)
          ? caught.message
          : 'Unable to save the course. Please try again.',
      )
    }
  }

  const titleHasInvalidLength = title.trim().length < 3 || title.trim().length > 200
  const titleError = error && titleHasInvalidLength ? error : undefined
  const formError = error && !titleError ? error : ''

  return (
    <Card>
      <form noValidate onSubmit={handleSubmit} className="space-y-6">
        <div>
          <h2 className="ui-section-title">
            {course ? 'Edit course' : 'Create course'}
          </h2>
          <p className="ui-hint">Set the details students will see when browsing.</p>
        </div>

        <div className="space-y-5">
          <FormField
            label="Title"
            htmlFor={titleId}
            hint="Use between 3 and 200 characters."
            error={titleError}
          >
            <input
              id={titleId}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className={teacherInputClass}
            />
          </FormField>
          <FormField
            label="Description"
            htmlFor={descriptionId}
            hint="Optional. Plain text only."
          >
            <textarea
              id={descriptionId}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={3}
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
            {isSaving ? 'Saving...' : course ? 'Save changes' : 'Create course'}
          </Button>
          <Button type="button" variant="secondary" onClick={onCancel} disabled={isSaving}>
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  )
}
