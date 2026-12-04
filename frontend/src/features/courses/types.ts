import { CEFR_LEVELS, getCourseMeta } from './englishCourseMeta'

export interface BackendCourse {
  id: string
  title: string
  description: string | null
  teacher_id: string
  is_published: boolean
  is_enrolled: boolean
}

export interface Course {
  id: string
  title: string
  description: string | null
  teacherId: string
  isPublished: boolean
  isEnrolled: boolean
}

export function toCourse(course: BackendCourse): Course {
  return {
    id: course.id,
    title: course.title,
    description: course.description,
    teacherId: course.teacher_id,
    isPublished: course.is_published,
    isEnrolled: course.is_enrolled,
  }
}

export function getCurrentLearningLevel(
  courses: Array<Course | null>,
): string | undefined {
  const levels = new Set(
    courses
      .filter((course): course is Course => course !== null)
      .map((course) => getCourseMeta(course).level.toUpperCase()),
  )

  return [...CEFR_LEVELS].reverse().find((level) => levels.has(level))
}
