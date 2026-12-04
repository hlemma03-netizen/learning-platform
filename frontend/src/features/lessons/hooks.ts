import { useQuery } from '@tanstack/react-query'

import { queryKeys } from '@/lib/query/queryKeys'

import { getStudentCourseLessons, getStudentLesson } from './lessonApi'

export function useStudentCourseLessons(courseId?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.lessons.course(courseId ?? ''),
    queryFn: () => getStudentCourseLessons(courseId!),
    enabled: Boolean(courseId) && enabled,
  })
}

export function useStudentLesson(lessonId?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.lessons.detail(lessonId ?? ''),
    queryFn: () => getStudentLesson(lessonId!),
    enabled: Boolean(lessonId) && enabled,
  })
}
