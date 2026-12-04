import { Card } from '@/components/ui/Card'
import type {
  QuestionType,
  QuizAnswerDraft,
  StudentQuizQuestion,
} from '@/features/quiz/types'

interface QuizQuestionProps {
  question: StudentQuizQuestion
  index: number
  total: number
  answer?: QuizAnswerDraft
  onChange: (answer: QuizAnswerDraft) => void
}

const typeLabels: Record<QuestionType, string> = {
  multiple_choice: 'Multiple choice',
  true_false: 'True or false',
  short_answer: 'Short answer',
}

const typeHints: Record<QuestionType, string> = {
  multiple_choice: 'Choose one option.',
  true_false: 'Choose True or False.',
  short_answer: 'Type your answer. Short answers may need teacher grading.',
}

export function QuizQuestion({
  question,
  index,
  total,
  answer,
  onChange,
}: QuizQuestionProps) {
  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium text-ink">
          Question {index + 1} of {total}
        </p>
        <p className="text-xs text-muted-strong">
          {typeLabels[question.questionType]} · {question.points}{' '}
          {question.points === 1 ? 'point' : 'points'}
        </p>
      </div>
      <p className="mt-2 text-sm text-muted-strong">
        {typeHints[question.questionType]}
      </p>
      <fieldset className="mt-4">
        <legend className="text-base font-semibold text-ink">
          {question.questionText}
        </legend>
        {question.questionType === 'short_answer' ? (
          <div className="mt-4">
            <label
              htmlFor={`quiz-answer-${question.id}`}
              className="block text-sm font-medium text-ink"
            >
              Your answer
            </label>
            <textarea
              id={`quiz-answer-${question.id}`}
              value={answer?.answerText ?? ''}
              onChange={(event) => onChange({ answerText: event.target.value })}
              rows={4}
              className="ui-input mt-1"
            />
          </div>
        ) : (
          <div className="mt-4 space-y-2">
            {question.options.map((option) => (
              <label
                key={option.id}
                htmlFor={`quiz-option-${question.id}-${option.id}`}
                className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border px-3 py-3 text-sm transition-colors ${
                  answer?.selectedOptionId === option.id
                    ? 'border-brand-800 bg-brand-50 text-ink ring-1 ring-brand-800'
                    : 'border-border text-ink hover:border-border hover:bg-canvas'
                }`}
              >
                <input
                  id={`quiz-option-${question.id}-${option.id}`}
                  type="radio"
                  name={`quiz-question-${question.id}`}
                  value={option.id}
                  checked={answer?.selectedOptionId === option.id}
                  onChange={() => onChange({ selectedOptionId: option.id })}
                  className="mt-0.5 h-4 w-4 accent-brand-900"
                />
                <span>{option.optionText}</span>
              </label>
            ))}
          </div>
        )}
      </fieldset>
    </Card>
  )
}
