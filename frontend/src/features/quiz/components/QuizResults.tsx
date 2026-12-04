import { Card } from '@/components/ui/Card'
import type {
  AttemptAnswer,
  QuestionType,
  QuizAttempt,
  StudentQuiz,
} from '@/features/quiz/types'

interface QuizResultsProps {
  quiz: StudentQuiz
  attempt: QuizAttempt
  answers: AttemptAnswer[]
}

const questionTypeLabels: Record<QuestionType, string> = {
  multiple_choice: 'Multiple choice',
  true_false: 'True or false',
  short_answer: 'Short answer',
}

export function QuizResults({ quiz, attempt, answers }: QuizResultsProps) {
  const questionMap = new Map(quiz.questions.map((question) => [question.id, question]))
  const totalPoints = quiz.questions.reduce((total, question) => total + question.points, 0)

  return (
    <div className="space-y-6">
      <Card>
        <h2 className="ui-section-title">Attempt result</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <p className="text-sm text-muted-strong">
              Score:{' '}
              <span className="ui-badge-strong">
                {attempt.score ?? 'Not scored yet'}
              </span>
              <span className="ml-2 text-xs text-muted-strong">
                out of {totalPoints} {totalPoints === 1 ? 'point' : 'points'}
              </span>
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-strong">
              Submitted:{' '}
              <span className="font-medium text-ink">
                {attempt.submittedAt
                  ? new Date(attempt.submittedAt).toLocaleString()
                  : 'Not submitted'}
              </span>
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-strong">
              Quiz questions:{' '}
              <span className="font-medium text-ink">{quiz.questions.length}</span>
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-strong">
              Answers submitted:{' '}
              <span className="font-medium text-ink">{answers.length}</span>
            </p>
          </div>
        </div>
        <p className="ui-hint">Your submitted attempt is final.</p>
        <p className="ui-hint">Pass/fail status is not provided by the backend.</p>
        <p className="ui-hint">
          Written explanations are not provided by the backend. Correct and Incorrect marks
          below are the per-question results returned by the server.
        </p>
      </Card>

      <section className="space-y-4">
        <h2 className="ui-section-title">Review your answers</h2>
        {answers.length === 0 ? (
          <Card>
            <p className="text-sm text-muted-strong">
              No answers were submitted for this attempt.
            </p>
          </Card>
        ) : (
          <div className="grid gap-3 lg:grid-cols-2">
            {answers.map((answer) => {
              const question = questionMap.get(answer.questionId)
              const selectedOption = question?.options.find(
                (option) => option.id === answer.selectedOptionId,
              )
              const questionIndex = quiz.questions.findIndex(
                (item) => item.id === answer.questionId,
              )

              return (
                <Card key={answer.id} className="gap-2">
                  <h3 className="text-sm font-semibold text-ink">
                    {questionIndex >= 0 ? `Question ${questionIndex + 1}: ` : ''}
                    {question?.questionText ?? 'Question unavailable'}
                  </h3>
                  {question ? (
                    <p className="ui-hint mt-0">
                      Question type: {questionTypeLabels[question.questionType]}
                    </p>
                  ) : null}
                  <p className="text-sm leading-relaxed text-muted-strong">
                    Your answer:{' '}
                    <span className="font-medium text-ink">
                      {selectedOption?.optionText ??
                        answer.answerText ??
                        'No answer recorded'}
                    </span>
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={
                        answer.isCorrect === null
                          ? 'ui-badge'
                          : answer.isCorrect
                            ? 'ui-badge-success'
                            : 'ui-badge-danger'
                      }
                    >
                      {answer.isCorrect === null
                        ? 'Awaiting teacher grading'
                        : answer.isCorrect
                          ? 'Correct'
                          : 'Incorrect'}
                    </span>
                    <span className="ui-hint mt-0">
                      Points awarded: {answer.pointsAwarded}
                    </span>
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
