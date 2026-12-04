import { apiClient } from '@/lib/api/client'
import { unwrap } from '@/lib/api/unwrap'

import {
  toCourseProgress,
  toLessonProgress,
  type BackendCourseProgress,
  type BackendLessonProgress,
  type CourseProgress,
  type LessonProgress,
} from './types'

export async function getLessonProgress(
  lessonId: string,
): Promise<LessonProgress | null> {
  const progress = await unwrap(
    apiClient.get<BackendLessonProgress | null>(`/progress/lesson/${lessonId}`),
  )
  return toLessonProgress(progress)
}

export async function getCourseProgress(
  courseId: string,
): Promise<CourseProgress> {
  const progress = await unwrap(
    apiClient.get<BackendCourseProgress>(`/progress/course/${courseId}`),
  )
  return toCourseProgress(progress)
}

export async function completeLesson(
  lessonId: string,
): Promise<LessonProgress | null> {
  const progress = await unwrap(
    apiClient.post<BackendLessonProgress>(
      `/progress/lesson/${lessonId}/complete`,
    ),
  )
  return toLessonProgress(progress)
}
