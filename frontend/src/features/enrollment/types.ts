import type { Course } from '@/features/courses/types'
import type { CourseProgress } from '@/features/progress/types'

export interface BackendEnrollment {
  id: string
  student_id: string
  course_id: string
  enrolled_at: string
}

export interface Enrollment {
  id: string
  studentId: string
  courseId: string
  enrolledAt: string
}

export function toEnrollment(enrollment: BackendEnrollment): Enrollment {
  return {
    id: enrollment.id,
    studentId: enrollment.student_id,
    courseId: enrollment.course_id,
    enrolledAt: enrollment.enrolled_at,
  }
}

export interface EnrolledCourseSummary {
  enrollment: Enrollment
  course: Course | null
  progress: CourseProgress | null
}
