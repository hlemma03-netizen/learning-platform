import { apiClient } from '@/lib/api/client'
import { unwrap } from '@/lib/api/unwrap'

import { toCourse, type BackendCourse, type Course } from './types'

export async function getCourses(): Promise<Course[]> {
  const courses = await unwrap(apiClient.get<BackendCourse[]>('/courses/'))
  return courses.map(toCourse)
}

export async function getCourse(courseId: string): Promise<Course> {
  const course = await unwrap(
    apiClient.get<BackendCourse>(`/courses/${courseId}`),
  )
  return toCourse(course)
}
