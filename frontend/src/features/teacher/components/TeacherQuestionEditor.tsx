import { useState, type FormEvent } from 'react'

import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorState } from '@/components/ui/ErrorState'
import { ConfirmDialog } from '@/features/teacher/components/ConfirmDialog'
import { FormField } from '@/features/teacher/components/FormField'
import { TeacherOptionForm } from '@/features/teacher/components/TeacherOptionForm'
import { teacherInputClass } from '@/features/teacher/components/formStyles'
import {
  useCreateOption,
  useDeleteOption,
  useDeleteQuestion,
  useTeacherOptions,
  useUpdateOption,
  useUpdateQuestion,
} from '@/features/teacher/hooks'
import type {
  OptionCreatePayload,
  OptionUpdatePayload,
  QuestionUpdatePayload,
  TeacherQuestion,
  TeacherQuizOption,
} from '@/features/teacher/types'
import { teacherErrorMessage } from '@/features/teacher/teacherUtils'
import { isApiError } from '@/lib/api/error'

interface TeacherQuestionEditorProps {
  quizId: string
  question: TeacherQuestion
}

const questionTypeLabels: Record<TeacherQuestion['questionType'], string> = {
  multiple_choice: 'Multiple choice',
  true_false: 'True / false',
  short_answer: 'Short answer',
}

export function TeacherQuestionEditor({
  quizId,
  question,
}: TeacherQuestionEditorProps) {
  const options = useTeacherOptions(question.id)
  const updateQuestion = useUpdateQuestion(quizId)
  const deleteQuestion = useDeleteQuestion(quizId)
  const createOption = useCreateOption(question.id)
  const updateOption = useUpdateOption(question.id)
  const deleteOption = useDeleteOption(question.id)

  const [isEditingQuestion, setIsEditingQuestion] = useState(false)
  const [questionText, setQuestionText] = useState(question.questionText)
  const [points, setPoints] = useState(String(question.points))
  const [order, setOrder] = useState(String(question.order))
  const [isAddingOption, setIsAddingOption] = useState(false)
  const [editingOption, setEditingOption] = useState<TeacherQuizOption | null>(null)
  const [optionTextDraft, setOptionTextDraft] = useState('')
  const [deleteOptionTarget, setDeleteOptionTarget] =
    useState<TeacherQuizOption | null>(null)
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
  const [error, setError] = useState('')

  async function runAction(action: () => Promise<void>, fallback: string) {
    setError('')
    try {
      await action()
    } catch (caught) {
      setError(isApiError(caught) ? caught.message : fallback)
    }
  }

  async function handleQuestionSubmit(event: FormEvent) {
    event.preventDefault()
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
    const payload: QuestionUpdatePayload = {
      questionText: trimmedText,
      points: parsedPoints,
      order: parsedOrder,
    }
    await runAction(async () => {
      await updateQuestion.mutateAsync({ questionId: question.id, payload })
      setIsEditingQuestion(false)
    }, 'Unable to update the question.')
  }

  async function handleCreateOption(payload: OptionCreatePayload) {
    await createOption.mutateAsync(payload)
    setIsAddingOption(false)
  }

  async function handleOptionTextSave(option: TeacherQuizOption) {
    const trimmedText = optionTextDraft.trim()
    if (!trimmedText || trimmedText.length > 500) {
      setError('Option text must be between 1 and 500 characters.')
      return
    }
    await runAction(async () => {
      const payload: OptionUpdatePayload = { optionText: trimmedText }
      await updateOption.mutateAsync({ optionId: option.id, payload })
      setEditingOption(null)
    }, 'Unable to update the option.')
  }

  async function handleCorrectToggle(option: TeacherQuizOption) {
    if (updateOption.isPending) return
    await runAction(async () => {
      const payload: OptionUpdatePayload = { isCorrect: !option.isCorrect }
      await updateOption.mutateAsync({ optionId: option.id, payload })
    }, 'Unable to update the option.')
  }

  const optionList = options.data ?? []

  return (
    <Card>
      <div className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="ui-badge">Question {question.order}</span>
              <span className="ui-badge">
                {questionTypeLabels[question.questionType]}
              </span>
            </div>
            <p className="text-sm font-medium text-ink">
              {question.questionText}
            </p>
            <p className="text-xs text-muted-strong">{question.points} points</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setIsEditingQuestion(true)}>
              Edit
            </Button>
            <Button variant="danger" onClick={() => setIsConfirmingDelete(true)}>
              Delete
            </Button>
          </div>
        </div>

        {error ? (
          <p role="alert" className="ui-error-banner">
            {error}
          </p>
        ) : null}

        {isEditingQuestion ? (
          <form noValidate onSubmit={(event) => void handleQuestionSubmit(event)} className="space-y-3">
            <FormField label="Question" htmlFor={`question-text-${question.id}`}>
              <textarea
                id={`question-text-${question.id}`}
                value={questionText}
                onChange={(event) => setQuestionText(event.target.value)}
                rows={2}
                className={teacherInputClass}
              />
            </FormField>
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField label="Points" htmlFor={`question-points-${question.id}`}>
                <input
                  id={`question-points-${question.id}`}
                  type="number"
                  min={1}
                  value={points}
                  onChange={(event) => setPoints(event.target.value)}
                  className={teacherInputClass}
                />
              </FormField>
              <FormField label="Order" htmlFor={`question-order-${question.id}`}>
                <input
                  id={`question-order-${question.id}`}
                  type="number"
                  min={1}
                  value={order}
                  onChange={(event) => setOrder(event.target.value)}
                  className={teacherInputClass}
                />
              </FormField>
            </div>
            <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row">
              <Button type="submit" disabled={updateQuestion.isPending}>
                {updateQuestion.isPending ? 'Saving...' : 'Save question'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setIsEditingQuestion(false)}
                disabled={updateQuestion.isPending}
              >
                Cancel
              </Button>
            </div>
          </form>
        ) : null}

        {question.questionType === 'short_answer' ? (
          <p className="rounded-md bg-canvas p-3 text-sm text-muted-strong">
            Short answers have no options. Grade submitted answers from the attempts page.
          </p>
        ) : (
          <div className="space-y-4 border-t border-border pt-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-ink">Options</h3>
                <p className="ui-hint">Choose the answer students should select.</p>
              </div>
              <Button variant="secondary" onClick={() => setIsAddingOption(true)}>
                Add option
              </Button>
            </div>

            {options.isPending ? (
              <p className="text-sm text-muted-strong">Loading options...</p>
            ) : null}

            {options.isError ? (
              <ErrorState
                message={teacherErrorMessage(options.error, 'Unable to load options.')}
                action={<Button onClick={() => void options.refetch()}>Retry</Button>}
              />
            ) : null}

            <ul className="space-y-2">
              {optionList.map((option) => (
                <li
                  key={option.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-4"
                >
                  {editingOption?.id === option.id ? (
                    <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
                      <input
                        aria-label="Option text"
                        value={optionTextDraft}
                        onChange={(event) => setOptionTextDraft(event.target.value)}
                        className={teacherInputClass}
                      />
                      <Button
                        onClick={() => void handleOptionTextSave(option)}
                        disabled={updateOption.isPending}
                      >
                        Save
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={() => setEditingOption(null)}
                        disabled={updateOption.isPending}
                      >
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <>
                      <span className="min-w-0 flex-1 text-sm text-ink">
                        {option.optionText}
                      </span>
                      <div className="flex flex-wrap items-center gap-3">
                        <label className="flex items-center gap-2 text-sm text-ink">
                          <input
                            type="checkbox"
                            checked={option.isCorrect}
                            onChange={() => void handleCorrectToggle(option)}
                            className="accent-brand-700"
                          />
                          Correct
                        </label>
                        {option.isCorrect ? (
                          <span className="ui-badge-strong">Answer key</span>
                        ) : null}
                        <Button
                          variant="secondary"
                          onClick={() => {
                            setOptionTextDraft(option.optionText)
                            setEditingOption(option)
                          }}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="danger"
                          onClick={() => setDeleteOptionTarget(option)}
                        >
                          Delete
                        </Button>
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>

            {!options.isPending && !options.isError && optionList.length === 0 ? (
              <p className="text-sm text-muted-strong">No options yet.</p>
            ) : null}

            {isAddingOption ? (
              <TeacherOptionForm
                isSaving={createOption.isPending}
                onSave={handleCreateOption}
                onCancel={() => setIsAddingOption(false)}
              />
            ) : null}
          </div>
        )}

        {isConfirmingDelete ? (
          <ConfirmDialog
            title="Delete question"
            message="Delete this question and its options? This cannot be undone."
            busy={deleteQuestion.isPending}
            onConfirm={() =>
              void runAction(async () => {
                await deleteQuestion.mutateAsync(question.id)
              }, 'Unable to delete the question.')
            }
            onCancel={() => setIsConfirmingDelete(false)}
          />
        ) : null}

        {deleteOptionTarget ? (
          <ConfirmDialog
            title="Delete option"
            message={`Delete "${deleteOptionTarget.optionText}"? This cannot be undone.`}
            busy={deleteOption.isPending}
            onConfirm={() =>
              void runAction(async () => {
                await deleteOption.mutateAsync(deleteOptionTarget.id)
                setDeleteOptionTarget(null)
              }, 'Unable to delete the option.')
            }
            onCancel={() => setDeleteOptionTarget(null)}
          />
        ) : null}
      </div>
    </Card>
  )
}
