import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { queryKeys } from '@/lib/query/queryKeys'

import {
  getCourseQuizzes,
  getMyQuizAttempts,
  getQuizAttempt,
  getQuizAttemptAnswers,
  getStudentQuiz,
  startQuizAttempt,
  submitQuizAttempt,
} from './quizApi'
import type {
  AnswerSubmitPayload,
  AttemptAnswer,
  QuizAttempt,
} from './types'

export function useCourseQuizzes(courseId?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.quizzes.course(courseId ?? ''),
    queryFn: () => getCourseQuizzes(courseId!),
    enabled: Boolean(courseId) && enabled,
  })
}

export function useStudentQuiz(quizId?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.quizzes.detail(quizId ?? ''),
    queryFn: () => getStudentQuiz(quizId!),
    enabled: Boolean(quizId) && enabled,
  })
}

export function useMyQuizAttempts(enabled = true) {
  return useQuery({
    queryKey: queryKeys.quizAttempts.mine(),
    queryFn: getMyQuizAttempts,
    enabled,
  })
}

export function useQuizAttempt(attemptId?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.quizAttempts.detail(attemptId ?? ''),
    queryFn: () => getQuizAttempt(attemptId!),
    enabled: Boolean(attemptId) && enabled,
  })
}

export function useQuizAttemptAnswers(attemptId?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.quizAttempts.answers(attemptId ?? ''),
    queryFn: () => getQuizAttemptAnswers(attemptId!),
    enabled: Boolean(attemptId) && enabled,
  })
}

export function useStartQuizAttempt() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: startQuizAttempt,
    onSuccess: async (attempt) => {
      queryClient.setQueryData(
        queryKeys.quizAttempts.detail(attempt.id),
        attempt,
      )
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.quizAttempts.mine(),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.quizAttempts.quiz(attempt.quizId),
        }),
      ])
    },
  })
}

export function useSubmitQuizAttempt(attemptId: string, quizId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (answers: AnswerSubmitPayload[]) =>
      submitQuizAttempt(attemptId, answers),
    onSuccess: async (attempt) => {
      queryClient.setQueryData<QuizAttempt>(
        queryKeys.quizAttempts.detail(attempt.id),
        attempt,
      )
      queryClient.setQueryData<AttemptAnswer[]>(
        queryKeys.quizAttempts.answers(attempt.id),
        [],
      )
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.quizAttempts.mine(),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.quizAttempts.quiz(quizId),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.quizAttempts.answers(attempt.id),
        }),
      ])
    },
  })
}
