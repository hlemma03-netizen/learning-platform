export interface BackendLessonProgress {
  id: string
  student_id: string
  lesson_id: string
  is_completed: boolean
  completed_at: string | null
}

export interface LessonProgress {
  id: string
  studentId: string
  lessonId: string
  isCompleted: boolean
  completedAt: string | null
}

export function toLessonProgress(
  value: BackendLessonProgress | null,
): LessonProgress | null {
  if (value === null) return null
  return {
    id: value.id,
    studentId: value.student_id,
    lessonId: value.lesson_id,
    isCompleted: value.is_completed,
    completedAt: value.completed_at,
  }
}

export interface BackendCourseProgress {
  course_id: string
  total_lessons: number
  completed_lessons: number
  completion_percentage: number
  is_completed: boolean
}

export interface CourseProgress {
  courseId: string
  totalLessons: number
  completedLessons: number
  completionPercentage: number
  isCompleted: boolean
}

export function toCourseProgress(
  value: BackendCourseProgress,
): CourseProgress {
  return {
    courseId: value.course_id,
    totalLessons: value.total_lessons,
    completedLessons: value.completed_lessons,
    completionPercentage: value.completion_percentage,
    isCompleted: value.is_completed,
  }
}
