import { getCourse } from '@/features/courses/courseApi'
import { getCourseProgress } from '@/features/progress/progressApi'
import { apiClient } from '@/lib/api/client'
import { normalizeApiError } from '@/lib/api/error'
import { unwrap } from '@/lib/api/unwrap'

import {
  toEnrollment,
  type BackendEnrollment,
  type EnrolledCourseSummary,
  type Enrollment,
} from './types'

export interface EnrolledCourseSummaryResult extends EnrolledCourseSummary {
  error: string | null
}

export async function getMyEnrollments(): Promise<Enrollment[]> {
  const enrollments = await unwrap(
    apiClient.get<BackendEnrollment[]>('/enrollments/my-enrollments'),
  )
  return enrollments.map(toEnrollment)
}

export async function enrollInCourse(courseId: string): Promise<Enrollment> {
  const enrollment = await unwrap(
    apiClient.post<BackendEnrollment>(`/enrollments/course/${courseId}`),
  )
  return toEnrollment(enrollment)
}

export async function getEnrolledCourseSummary(
  enrollment: Enrollment,
): Promise<EnrolledCourseSummaryResult> {
  const [courseResult, progressResult] = await Promise.allSettled([
    getCourse(enrollment.courseId),
    getCourseProgress(enrollment.courseId),
  ])

  const course = courseResult.status === 'fulfilled' ? courseResult.value : null
  const progress =
    progressResult.status === 'fulfilled' ? progressResult.value : null
  let error: string | null = null

  if (courseResult.status === 'rejected') {
    error = normalizeApiError(courseResult.reason).message
  } else if (progressResult.status === 'rejected') {
    error = normalizeApiError(progressResult.reason).message
  }

  return { enrollment, course, progress, error }
}

export async function getMyLearningOverview(): Promise<
  EnrolledCourseSummaryResult[]
> {
  const enrollments = await getMyEnrollments()
  return Promise.all(enrollments.map(getEnrolledCourseSummary))
}
