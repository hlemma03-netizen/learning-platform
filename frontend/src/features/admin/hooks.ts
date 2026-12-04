import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { UserRole } from '@/features/auth/types'
import { queryKeys } from '@/lib/query/queryKeys'

import {
  getAdminAttemptAnswers,
  getAdminCourses,
  getAdminQuizAttempts,
  getAdminStats,
  getAdminSubmissions,
  getAdminUsers,
  updateAdminCoursePublish,
  updateAdminUserRole,
  updateAdminUserStatus,
} from './adminApi'

export function useAdminStats() {
  return useQuery({
    queryKey: queryKeys.admin.stats(),
    queryFn: getAdminStats,
  })
}

export function useAdminUsers() {
  return useQuery({
    queryKey: queryKeys.admin.users(),
    queryFn: getAdminUsers,
  })
}

export function useAdminCourses() {
  return useQuery({
    queryKey: queryKeys.admin.courses(),
    queryFn: getAdminCourses,
  })
}

export function useAdminSubmissions() {
  return useQuery({
    queryKey: queryKeys.admin.submissions(),
    queryFn: getAdminSubmissions,
  })
}

export function useAdminQuizAttempts() {
  return useQuery({
    queryKey: queryKeys.admin.quizAttempts(),
    queryFn: getAdminQuizAttempts,
  })
}

export function useAdminAttemptAnswers(attemptId?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.admin.attemptAnswers(attemptId ?? ''),
    queryFn: () => getAdminAttemptAnswers(attemptId!),
    enabled: Boolean(attemptId) && enabled,
  })
}

export function useUpdateAdminUserRole() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: UserRole }) =>
      updateAdminUserRole(userId, role),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.users() }),
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.stats() }),
      ])
    },
  })
}

export function useUpdateAdminUserStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ userId, isActive }: { userId: string; isActive: boolean }) =>
      updateAdminUserStatus(userId, isActive),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.users() }),
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.stats() }),
      ])
    },
  })
}

export function useUpdateAdminCoursePublish() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ courseId, isPublished }: { courseId: string; isPublished: boolean }) =>
      updateAdminCoursePublish(courseId, isPublished),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.courses() }),
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.stats() }),
      ])
    },
  })
}
