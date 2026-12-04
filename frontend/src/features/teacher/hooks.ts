import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { queryKeys } from '@/lib/query/queryKeys'

import {
  createCourse,
  createLesson,
  createOption,
  createQuestion,
  createQuiz,
  deleteCourse,
  deleteLesson,
  deleteOption,
  deleteQuestion,
  deleteQuiz,
  getTeacherAttemptAnswers,
  getTeacherCourse,
  getTeacherCourses,
  getTeacherLessons,
  getTeacherOptions,
  getTeacherQuestions,
  getTeacherQuiz,
  getTeacherQuizAttempts,
  getTeacherQuizzes,
  gradeAnswer,
  updateCourse,
  updateLesson,
  updateOption,
  updateQuestion,
  updateQuiz,
} from './teacherApi'

export function useTeacherCourses(enabled = true) {
  return useQuery({
    queryKey: queryKeys.teacher.courses(),
    queryFn: getTeacherCourses,
    enabled,
  })
}

export function useTeacherCourse(courseId?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.teacher.course(courseId ?? ''),
    queryFn: () => getTeacherCourse(courseId!),
    enabled: Boolean(courseId) && enabled,
  })
}

export function useTeacherLessons(courseId?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.teacher.lessons(courseId ?? ''),
    queryFn: () => getTeacherLessons(courseId!),
    enabled: Boolean(courseId) && enabled,
  })
}

export function useTeacherQuizzes(courseId?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.teacher.quizzes(courseId ?? ''),
    queryFn: () => getTeacherQuizzes(courseId!),
    enabled: Boolean(courseId) && enabled,
  })
}

export function useTeacherQuiz(quizId?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.teacher.quiz(quizId ?? ''),
    queryFn: () => getTeacherQuiz(quizId!),
    enabled: Boolean(quizId) && enabled,
  })
}

export function useTeacherQuestions(quizId?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.teacher.questions(quizId ?? ''),
    queryFn: () => getTeacherQuestions(quizId!),
    enabled: Boolean(quizId) && enabled,
  })
}

export function useTeacherOptions(questionId?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.teacher.options(questionId ?? ''),
    queryFn: () => getTeacherOptions(questionId!),
    enabled: Boolean(questionId) && enabled,
  })
}

export function useTeacherQuizAttempts(quizId?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.teacher.quizAttempts(quizId ?? ''),
    queryFn: () => getTeacherQuizAttempts(quizId!),
    enabled: Boolean(quizId) && enabled,
  })
}

export function useTeacherAttemptAnswers(attemptId?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.teacher.attemptAnswers(attemptId ?? ''),
    queryFn: () => getTeacherAttemptAnswers(attemptId!),
    enabled: Boolean(attemptId) && enabled,
  })
}

export function useCreateCourse() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createCourse,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.teacher.courses() })
    },
  })
}

export function useUpdateCourse() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ courseId, payload }: {
      courseId: string
      payload: Parameters<typeof updateCourse>[1]
    }) => updateCourse(courseId, payload),
    onSuccess: async (course) => {
      queryClient.setQueryData(queryKeys.teacher.course(course.id), course)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.teacher.courses() }),
        queryClient.invalidateQueries({ queryKey: queryKeys.courses.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
      ])
    },
  })
}

export function useDeleteCourse() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteCourse,
    onSuccess: async (_result, courseId) => {
      queryClient.removeQueries({ queryKey: queryKeys.teacher.course(courseId) })
      queryClient.removeQueries({ queryKey: queryKeys.teacher.lessons(courseId) })
      queryClient.removeQueries({ queryKey: queryKeys.teacher.quizzes(courseId) })
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.teacher.courses() }),
        queryClient.invalidateQueries({ queryKey: queryKeys.courses.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
      ])
    },
  })
}

export function useCreateLesson(courseId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: Parameters<typeof createLesson>[1]) =>
      createLesson(courseId, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.teacher.lessons(courseId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.lessons.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.progress.all }),
      ])
    },
  })
}

export function useUpdateLesson(courseId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ lessonId, payload }: {
      lessonId: string
      payload: Parameters<typeof updateLesson>[1]
    }) => updateLesson(lessonId, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.teacher.lessons(courseId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.lessons.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.progress.all }),
      ])
    },
  })
}

export function useDeleteLesson(courseId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteLesson,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.teacher.lessons(courseId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.lessons.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.progress.all }),
      ])
    },
  })
}

export function useCreateQuiz(courseId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: Parameters<typeof createQuiz>[1]) =>
      createQuiz(courseId, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.teacher.quizzes(courseId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.quizzes.all }),
      ])
    },
  })
}

export function useUpdateQuiz(courseId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ quizId, payload }: {
      quizId: string
      payload: Parameters<typeof updateQuiz>[1]
    }) => updateQuiz(quizId, payload),
    onSuccess: async (quiz) => {
      queryClient.setQueryData(queryKeys.teacher.quiz(quiz.id), quiz)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.teacher.quizzes(courseId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.teacher.quiz(quiz.id) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.quizzes.all }),
      ])
    },
  })
}

export function useDeleteQuiz(courseId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteQuiz,
    onSuccess: async (_result, quizId) => {
      queryClient.removeQueries({ queryKey: queryKeys.teacher.quiz(quizId) })
      queryClient.removeQueries({ queryKey: queryKeys.teacher.questions(quizId) })
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.teacher.quizzes(courseId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.quizzes.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.quizAttempts.all }),
      ])
    },
  })
}

export function useCreateQuestion(quizId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: Parameters<typeof createQuestion>[1]) =>
      createQuestion(quizId, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.teacher.questions(quizId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.teacher.quiz(quizId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.quizzes.all }),
      ])
    },
  })
}

export function useUpdateQuestion(quizId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ questionId, payload }: {
      questionId: string
      payload: Parameters<typeof updateQuestion>[1]
    }) => updateQuestion(questionId, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.teacher.questions(quizId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.quizzes.all }),
      ])
    },
  })
}

export function useDeleteQuestion(quizId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteQuestion,
    onSuccess: async (_result, questionId) => {
      queryClient.removeQueries({ queryKey: queryKeys.teacher.options(questionId) })
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.teacher.questions(quizId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.quizzes.all }),
      ])
    },
  })
}

export function useCreateOption(questionId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: Parameters<typeof createOption>[1]) =>
      createOption(questionId, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.teacher.options(questionId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.quizzes.all }),
      ])
    },
  })
}

export function useUpdateOption(questionId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ optionId, payload }: {
      optionId: string
      payload: Parameters<typeof updateOption>[1]
    }) => updateOption(optionId, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.teacher.options(questionId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.quizzes.all }),
      ])
    },
  })
}

export function useDeleteOption(questionId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteOption,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.teacher.options(questionId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.quizzes.all }),
      ])
    },
  })
}

export function useGradeAnswer(quizId: string, attemptId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ answerId, payload }: {
      answerId: string
      payload: Parameters<typeof gradeAnswer>[1]
    }) => gradeAnswer(answerId, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.teacher.attemptAnswers(attemptId),
        }),
        queryClient.invalidateQueries({ queryKey: queryKeys.teacher.quizAttempts(quizId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.quizAttempts.all }),
      ])
    },
  })
}
