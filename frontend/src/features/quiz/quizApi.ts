import { apiClient } from '@/lib/api/client'
import { unwrap } from '@/lib/api/unwrap'

import {
  toAttemptAnswer,
  toQuizAttempt,
  toQuizSummary,
  toStudentQuiz,
  type AnswerSubmitPayload,
  type AttemptAnswer,
  type BackendAttemptAnswer,
  type BackendQuizAttempt,
  type BackendQuizSummary,
  type BackendStudentQuiz,
  type QuizAttempt,
  type QuizSummary,
  type StudentQuiz,
} from './types'

export async function getCourseQuizzes(courseId: string): Promise<QuizSummary[]> {
  const quizzes = await unwrap(
    apiClient.get<BackendQuizSummary[]>(`/quizzes/student/course/${courseId}`),
  )
  return quizzes.map(toQuizSummary)
}

export async function getStudentQuiz(quizId: string): Promise<StudentQuiz> {
  const quiz = await unwrap(
    apiClient.get<BackendStudentQuiz>(`/quizzes/student/${quizId}`),
  )
  return toStudentQuiz(quiz)
}

export async function startQuizAttempt(quizId: string): Promise<QuizAttempt> {
  const attempt = await unwrap(
    apiClient.post<BackendQuizAttempt>(`/quiz-attempts/quiz/${quizId}/start`),
  )
  return toQuizAttempt(attempt)
}

export async function submitQuizAttempt(
  attemptId: string,
  answers: AnswerSubmitPayload[],
): Promise<QuizAttempt> {
  const attempt = await unwrap(
    apiClient.post<BackendQuizAttempt>(`/quiz-attempts/${attemptId}/submit`, {
      answers,
    }),
  )
  return toQuizAttempt(attempt)
}

export async function getMyQuizAttempts(): Promise<QuizAttempt[]> {
  const attempts = await unwrap(
    apiClient.get<BackendQuizAttempt[]>('/quiz-attempts/my-attempts'),
  )
  return attempts.map(toQuizAttempt)
}

export async function getQuizAttempt(attemptId: string): Promise<QuizAttempt> {
  const attempt = await unwrap(
    apiClient.get<BackendQuizAttempt>(`/quiz-attempts/my/${attemptId}`),
  )
  return toQuizAttempt(attempt)
}

export async function getQuizAttemptAnswers(
  attemptId: string,
): Promise<AttemptAnswer[]> {
  const answers = await unwrap(
    apiClient.get<BackendAttemptAnswer[]>(`/quiz-attempts/my/${attemptId}/answers`),
  )
  return answers.map(toAttemptAnswer)
}
