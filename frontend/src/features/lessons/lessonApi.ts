import { apiClient } from '@/lib/api/client'
import { unwrap } from '@/lib/api/unwrap'

import { toLesson, type BackendLesson, type Lesson } from './types'

export async function getStudentCourseLessons(
  courseId: string,
): Promise<Lesson[]> {
  const lessons = await unwrap(
    apiClient.get<BackendLesson[]>(`/lessons/student/course/${courseId}`),
  )
  return lessons.map(toLesson)
}

export async function getStudentLesson(lessonId: string): Promise<Lesson> {
  const lesson = await unwrap(
    apiClient.get<BackendLesson>(`/lessons/student/${lessonId}`),
  )
  return toLesson(lesson)
}
