import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { LoadingCards } from '@/components/ui/LoadingCards'
import { TeacherGradeForm } from '@/features/teacher/components/TeacherGradeForm'
import {
  useGradeAnswer,
  useTeacherAttemptAnswers,
  useTeacherQuestions,
  useTeacherOptions,
} from '@/features/teacher/hooks'
import type { QuizAttempt } from '@/features/quiz/types'
import type { AttemptAnswer } from '@/features/teacher/types'
import {
  teacherErrorMessage,
  teacherShortId,
} from '@/features/teacher/teacherUtils'

interface TeacherAttemptReviewProps {
  quizId: string
  attempt: QuizAttempt
}

interface AnswerOptionLabelProps {
  questionId: string
  optionId: string | null
}

function AnswerOptionLabel({ questionId, optionId }: AnswerOptionLabelProps) {
  const options = useTeacherOptions(questionId)

  if (options.isPending) return <span className="text-muted-strong">Loading option...</span>
  if (options.isError) {
    return (
      <span className="text-danger">
        {teacherErrorMessage(options.error, 'Unable to load option.')}
      </span>
    )
  }
  const option = options.data?.find((item) => item.id === optionId)
  return (
    <span>
      {option ? option.optionText : optionId ? teacherShortId(optionId) : 'No option selected'}
    </span>
  )
}

function AnswerRow({
  answer,
  attempt,
  questionText,
  questionType,
  maxPoints,
  gradeAnswer,
  isGrading,
}: {
  answer: AttemptAnswer
  attempt: QuizAttempt
  questionText: string
  questionType: string
  maxPoints: number
  gradeAnswer: ReturnType<typeof useGradeAnswer>
  isGrading: boolean
}) {
  const canGrade =
    attempt.status === 'submitted' &&
    questionType === 'short_answer' &&
    Boolean(answer.answerText)

  return (
    <li className="space-y-3 rounded-lg border border-border p-4">
      <p className="text-sm font-medium text-ink">{questionText}</p>
      <p className="text-sm leading-relaxed text-ink">
        {answer.answerText ? (
          <span>Answer: {answer.answerText}</span>
        ) : (
          <span>
            Selected:{' '}
            <AnswerOptionLabel
              questionId={answer.questionId}
              optionId={answer.selectedOptionId}
            />
          </span>
        )}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <span className="ui-badge">
          {answer.isCorrect === null
            ? 'Not graded'
            : answer.isCorrect
              ? 'Correct'
              : 'Incorrect'}
        </span>
        <span className="text-xs text-muted-strong">
          {answer.pointsAwarded}/{maxPoints} points
        </span>
      </div>
      {canGrade ? (
        <TeacherGradeForm
          key={answer.id}
          maxPoints={maxPoints}
          isSaving={isGrading}
          onSave={async (payload) => {
            await gradeAnswer.mutateAsync({ answerId: answer.id, payload })
          }}
        />
      ) : null}
    </li>
  )
}

export function TeacherAttemptReview({ quizId, attempt }: TeacherAttemptReviewProps) {
  const answers = useTeacherAttemptAnswers(attempt.id)
  const questions = useTeacherQuestions(quizId)
  const gradeAnswer = useGradeAnswer(quizId, attempt.id)

  if (answers.isPending || questions.isPending) {
    return <LoadingCards label="Loading answers" count={2} />
  }

  if (answers.isError || questions.isError) {
    return (
      <ErrorState
        message={teacherErrorMessage(
          answers.error ?? questions.error,
          'Unable to load attempt answers.',
        )}
        action={
          <Button
            onClick={() => {
              void answers.refetch()
              void questions.refetch()
            }}
          >
            Retry
          </Button>
        }
      />
    )
  }

  const answerList = answers.data ?? []

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="ui-section-title">Attempt answers</h2>
          <p className="ui-hint">Attempt ref: {teacherShortId(attempt.id)}</p>
        </div>
        <span className="ui-badge">{answerList.length} answers</span>
      </div>

      {answerList.length === 0 ? (
        <div className="mt-4">
          <EmptyState title="No answers" message="This attempt has no saved answers." />
        </div>
      ) : (
        <ul className="mt-5 space-y-3">
          {answerList.map((answer) => {
            const question = questions.data?.find(
              (item) => item.id === answer.questionId,
            )
            if (!question) return null
            return (
              <AnswerRow
                key={answer.id}
                answer={answer}
                attempt={attempt}
                questionText={question.questionText}
                questionType={question.questionType}
                maxPoints={question.points}
                gradeAnswer={gradeAnswer}
                isGrading={gradeAnswer.isPending}
              />
            )
          })}
        </ul>
      )}
    </Card>
  )
}
