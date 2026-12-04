import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { queryKeys } from '@/lib/query/queryKeys'

import {
  completeLesson,
  getCourseProgress,
  getLessonProgress,
} from './progressApi'
import type { LessonProgress } from './types'

export function useLessonProgress(lessonId?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.progress.lesson(lessonId ?? ''),
    queryFn: () => getLessonProgress(lessonId!),
    enabled: Boolean(lessonId) && enabled,
  })
}

export function useCourseProgress(courseId?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.progress.course(courseId ?? ''),
    queryFn: () => getCourseProgress(courseId!),
    enabled: Boolean(courseId) && enabled,
  })
}

export function useCompleteLesson(courseId: string, lessonId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => completeLesson(lessonId),
    onSuccess: async (progress) => {
      queryClient.setQueryData<LessonProgress | null>(
        queryKeys.progress.lesson(lessonId),
        progress,
      )
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.progress.course(courseId),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.enrollments.learning(),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.dashboard.student(),
        }),
      ])
    },
  })
}
