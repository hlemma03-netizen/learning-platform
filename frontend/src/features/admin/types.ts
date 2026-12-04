import type {
  AttemptAnswer,
  BackendAttemptAnswer,
  BackendQuizAttempt,
  QuizAttempt,
} from '@/features/quiz/types'
import {
  toAttemptAnswer,
  toQuizAttempt,
} from '@/features/quiz/types'
import { USER_ROLES, type UserRole } from '@/features/auth/types'

export type { AttemptAnswer, BackendAttemptAnswer, BackendQuizAttempt, QuizAttempt }
export { toAttemptAnswer, toQuizAttempt }

export interface BackendAdminUser {
  id: string
  email: string
  first_name: string
  last_name: string
  role: UserRole
  is_active: boolean
}

export interface AdminUser {
  id: string
  email: string
  firstName: string
  lastName: string
  role: UserRole
  isActive: boolean
}

export function toAdminUser(user: BackendAdminUser): AdminUser {
  return {
    id: user.id,
    email: user.email,
    firstName: user.first_name,
    lastName: user.last_name,
    role: user.role,
    isActive: user.is_active,
  }
}

export interface BackendAdminCourse {
  id: string
  title: string
  description: string | null
  teacher_id: string
  is_published: boolean
}

export interface AdminCourse {
  id: string
  title: string
  description: string | null
  teacherId: string
  isPublished: boolean
}

export function toAdminCourse(course: BackendAdminCourse): AdminCourse {
  return {
    id: course.id,
    title: course.title,
    description: course.description,
    teacherId: course.teacher_id,
    isPublished: course.is_published,
  }
}

export interface BackendPlatformStats {
  total_users: number
  total_students: number
  total_teachers: number
  total_admins: number
  active_users: number
  total_courses: number
  published_courses: number
  total_enrollments: number
  total_assignments: number
  total_submissions: number
  total_quizzes: number
  total_quiz_attempts: number
}

export interface PlatformStats {
  totalUsers: number
  totalStudents: number
  totalTeachers: number
  totalAdmins: number
  activeUsers: number
  totalCourses: number
  publishedCourses: number
  totalEnrollments: number
  totalAssignments: number
  totalSubmissions: number
  totalQuizzes: number
  totalQuizAttempts: number
}

export function toPlatformStats(stats: BackendPlatformStats): PlatformStats {
  return {
    totalUsers: stats.total_users,
    totalStudents: stats.total_students,
    totalTeachers: stats.total_teachers,
    totalAdmins: stats.total_admins,
    activeUsers: stats.active_users,
    totalCourses: stats.total_courses,
    publishedCourses: stats.published_courses,
    totalEnrollments: stats.total_enrollments,
    totalAssignments: stats.total_assignments,
    totalSubmissions: stats.total_submissions,
    totalQuizzes: stats.total_quizzes,
    totalQuizAttempts: stats.total_quiz_attempts,
  }
}

export interface BackendAdminSubmission {
  id: string
  assignment_id: string
  student_id: string
  content: string
  submitted_at: string
  score: number | null
  feedback: string | null
  graded_at: string | null
}

export interface AdminSubmission {
  id: string
  assignmentId: string
  studentId: string
  content: string
  submittedAt: string
  score: number | null
  feedback: string | null
  gradedAt: string | null
}

export function toAdminSubmission(
  submission: BackendAdminSubmission,
): AdminSubmission {
  return {
    id: submission.id,
    assignmentId: submission.assignment_id,
    studentId: submission.student_id,
    content: submission.content,
    submittedAt: submission.submitted_at,
    score: submission.score,
    feedback: submission.feedback,
    gradedAt: submission.graded_at,
  }
}

export const adminRoleOptions = USER_ROLES
export type AdminRoleFilter = UserRole | 'all'
export type AdminStatusFilter = 'all' | 'active' | 'inactive'
export type AdminCourseStatusFilter = 'all' | 'published' | 'draft'
