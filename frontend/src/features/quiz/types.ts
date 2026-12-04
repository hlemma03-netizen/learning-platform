export type QuestionType = 'multiple_choice' | 'true_false' | 'short_answer'

export type QuizAttemptStatus = 'in_progress' | 'submitted'

export interface BackendQuizSummary {
  id: string
  course_id: string
  lesson_id: string | null
  title: string
  description: string | null
  time_limit_minutes: number | null
  max_attempts: number
  is_published: boolean
  created_at: string
  updated_at: string
}

export interface QuizSummary {
  id: string
  courseId: string
  lessonId: string | null
  title: string
  description: string | null
  timeLimitMinutes: number | null
  maxAttempts: number
}

export function toQuizSummary(quiz: BackendQuizSummary): QuizSummary {
  return {
    id: quiz.id,
    courseId: quiz.course_id,
    lessonId: quiz.lesson_id,
    title: quiz.title,
    description: quiz.description,
    timeLimitMinutes: quiz.time_limit_minutes,
    maxAttempts: quiz.max_attempts,
  }
}

export interface BackendStudentQuizOption {
  id: string
  option_text: string
}

export interface StudentQuizOption {
  id: string
  optionText: string
}

export interface BackendStudentQuizQuestion {
  id: string
  quiz_id: string
  question_text: string
  question_type: QuestionType
  points: number
  order: number
  options: BackendStudentQuizOption[]
}

export interface StudentQuizQuestion {
  id: string
  quizId: string
  questionText: string
  questionType: QuestionType
  points: number
  order: number
  options: StudentQuizOption[]
}

export interface BackendStudentQuiz {
  id: string
  course_id: string
  lesson_id: string | null
  title: string
  description: string | null
  time_limit_minutes: number | null
  max_attempts: number
  questions: BackendStudentQuizQuestion[]
}

export interface StudentQuiz {
  id: string
  courseId: string
  lessonId: string | null
  title: string
  description: string | null
  timeLimitMinutes: number | null
  maxAttempts: number
  questions: StudentQuizQuestion[]
}

export function toStudentQuiz(quiz: BackendStudentQuiz): StudentQuiz {
  return {
    id: quiz.id,
    courseId: quiz.course_id,
    lessonId: quiz.lesson_id,
    title: quiz.title,
    description: quiz.description,
    timeLimitMinutes: quiz.time_limit_minutes,
    maxAttempts: quiz.max_attempts,
    questions: quiz.questions.map((question) => ({
      id: question.id,
      quizId: question.quiz_id,
      questionText: question.question_text,
      questionType: question.question_type,
      points: question.points,
      order: question.order,
      options: question.options.map((option) => ({
        id: option.id,
        optionText: option.option_text,
      })),
    })),
  }
}

export interface BackendQuizAttempt {
  id: string
  quiz_id: string
  student_id: string
  started_at: string
  submitted_at: string | null
  score: number | null
  status: QuizAttemptStatus
}

export interface QuizAttempt {
  id: string
  quizId: string
  studentId: string
  startedAt: string
  submittedAt: string | null
  score: number | null
  status: QuizAttemptStatus
}

export function toQuizAttempt(attempt: BackendQuizAttempt): QuizAttempt {
  return {
    id: attempt.id,
    quizId: attempt.quiz_id,
    studentId: attempt.student_id,
    startedAt: attempt.started_at,
    submittedAt: attempt.submitted_at,
    score: attempt.score,
    status: attempt.status,
  }
}

export interface BackendAttemptAnswer {
  id: string
  attempt_id: string
  question_id: string
  selected_option_id: string | null
  answer_text: string | null
  is_correct: boolean | null
  points_awarded: number
}

export interface AttemptAnswer {
  id: string
  attemptId: string
  questionId: string
  selectedOptionId: string | null
  answerText: string | null
  isCorrect: boolean | null
  pointsAwarded: number
}

export function toAttemptAnswer(answer: BackendAttemptAnswer): AttemptAnswer {
  return {
    id: answer.id,
    attemptId: answer.attempt_id,
    questionId: answer.question_id,
    selectedOptionId: answer.selected_option_id,
    answerText: answer.answer_text,
    isCorrect: answer.is_correct,
    pointsAwarded: answer.points_awarded,
  }
}

export interface QuizAnswerDraft {
  selectedOptionId?: string
  answerText?: string
}

export interface AnswerSubmitPayload {
  question_id: string
  selected_option_id?: string | null
  answer_text?: string | null
}
