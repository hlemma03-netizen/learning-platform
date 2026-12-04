import { useQuery } from '@tanstack/react-query'

import { queryKeys } from '@/lib/query/queryKeys'

import { getCourse, getCourses } from './courseApi'

export function useCourses() {
  return useQuery({
    queryKey: queryKeys.courses.list(),
    queryFn: getCourses,
  })
}

export function useCourse(courseId?: string) {
  return useQuery({
    queryKey: queryKeys.courses.detail(courseId ?? ''),
    queryFn: () => getCourse(courseId!),
    enabled: Boolean(courseId),
  })
}
