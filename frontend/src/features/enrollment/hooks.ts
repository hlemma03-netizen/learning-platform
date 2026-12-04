import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { isApiError } from '@/lib/api/error'
import { queryKeys } from '@/lib/query/queryKeys'

import {
  enrollInCourse,
  getMyEnrollments,
  getMyLearningOverview,
} from './enrollmentApi'

export function useMyEnrollments() {
  return useQuery({
    queryKey: queryKeys.enrollments.list(),
    queryFn: getMyEnrollments,
  })
}

export function useMyLearning(enabled = true) {
  return useQuery({
    queryKey: queryKeys.enrollments.learning(),
    queryFn: getMyLearningOverview,
    enabled,
  })
}

export function useEnrollInCourse() {
  const queryClient = useQueryClient()

  const invalidateEnrollmentState = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.courses.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.enrollments.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.student() }),
    ])
  }

  return useMutation({
    mutationFn: enrollInCourse,
    onSuccess: invalidateEnrollmentState,
    onError: async (error) => {
      if (isApiError(error) && error.status === 409) {
        await invalidateEnrollmentState()
      }
    },
  })
}
