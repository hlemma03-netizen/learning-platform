import { apiClient } from '@/lib/api/client'
import { unwrap } from '@/lib/api/unwrap'
import type {
  AttemptAnswer,
  BackendAttemptAnswer,
  BackendQuizAttempt,
  QuizAttempt,
} from '@/features/quiz/types'
import type { UserRole } from '@/features/auth/types'

import {
  toAdminCourse,
  toAdminSubmission,
  toAdminUser,
  toAttemptAnswer,
  toPlatformStats,
  toQuizAttempt,
  type AdminCourse,
  type AdminSubmission,
  type AdminUser,
  type BackendAdminCourse,
  type BackendAdminSubmission,
  type BackendAdminUser,
  type BackendPlatformStats,
  type PlatformStats,
} from './types'

export async function getAdminUsers(): Promise<AdminUser[]> {
  const users = await unwrap(apiClient.get<BackendAdminUser[]>('/admin/users'))
  return users.map(toAdminUser)
}

export async function updateAdminUserRole(
  userId: string,
  role: UserRole,
): Promise<AdminUser> {
  const user = await unwrap(
    apiClient.patch<BackendAdminUser>(`/admin/users/${userId}/role`, { role }),
  )
  return toAdminUser(user)
}

export async function updateAdminUserStatus(
  userId: string,
  isActive: boolean,
): Promise<AdminUser> {
  const user = await unwrap(
    apiClient.patch<BackendAdminUser>(`/admin/users/${userId}/status`, {
      is_active: isActive,
    }),
  )
  return toAdminUser(user)
}

export async function getAdminCourses(): Promise<AdminCourse[]> {
  const courses = await unwrap(apiClient.get<BackendAdminCourse[]>('/admin/courses'))
  return courses.map(toAdminCourse)
}

export async function updateAdminCoursePublish(
  courseId: string,
  isPublished: boolean,
): Promise<AdminCourse> {
  const course = await unwrap(
    apiClient.patch<BackendAdminCourse>(`/admin/courses/${courseId}/publish`, {
      is_published: isPublished,
    }),
  )
  return toAdminCourse(course)
}

export async function getAdminStats(): Promise<PlatformStats> {
  const stats = await unwrap(apiClient.get<BackendPlatformStats>('/admin/stats'))
  return toPlatformStats(stats)
}

export async function getAdminSubmissions(): Promise<AdminSubmission[]> {
  const submissions = await unwrap(
    apiClient.get<BackendAdminSubmission[]>('/admin/submissions'),
  )
  return submissions.map(toAdminSubmission)
}

export async function getAdminQuizAttempts(): Promise<QuizAttempt[]> {
  const attempts = await unwrap(apiClient.get<BackendQuizAttempt[]>('/admin/quiz-attempts'))
  return attempts.map(toQuizAttempt)
}

export async function getAdminAttemptAnswers(
  attemptId: string,
): Promise<AttemptAnswer[]> {
  const answers = await unwrap(
    apiClient.get<BackendAttemptAnswer[]>(`/admin/quiz-attempts/${attemptId}/answers`),
  )
  return answers.map(toAttemptAnswer)
}
