import type {
  BackendAdminCourse,
  BackendAdminSubmission,
  BackendAdminUser,
  BackendPlatformStats,
} from '@/features/admin/types'
import type { BackendCourse } from '@/features/courses/types'
import type { BackendEnrollment } from '@/features/enrollment/types'
import type { BackendLesson } from '@/features/lessons/types'
import type {
  BackendCourseProgress,
  BackendLessonProgress,
} from '@/features/progress/types'
import type {
  BackendAttemptAnswer,
  BackendQuizAttempt,
  BackendQuizSummary,
  BackendStudentQuiz,
} from '@/features/quiz/types'

export const backendCourse: BackendCourse = {
  id: '11111111-1111-4111-8111-111111111111',
  title: 'English Foundations',
  description: [
    'Build core grammar and vocabulary skills.',
    'Category: Grammar',
    'Level: B1',
    'Duration: 5 weeks',
  ].join('\n'),
  teacher_id: '22222222-2222-4222-8222-222222222222',
  is_published: true,
  is_enrolled: false,
}

export function makeBackendLesson(
  overrides: Partial<BackendLesson> = {},
): BackendLesson {
  return {
    id: '33333333-3333-4333-8333-333333333333',
    course_id: backendCourse.id,
    title: 'Present Simple',
    description: 'Learn how to describe routines.',
    content: 'Use present simple for habits and facts.',
    order: 1,
    is_published: true,
    ...overrides,
  }
}

export const backendLesson: BackendLesson = makeBackendLesson()

export const backendEnrollment: BackendEnrollment = {
  id: '44444444-4444-4444-8444-444444444444',
  student_id: '55555555-5555-4555-8555-555555555555',
  course_id: backendCourse.id,
  enrolled_at: '2026-11-20T10:00:00Z',
}

export const backendLessonProgress: BackendLessonProgress = {
  id: '66666666-6666-4666-8666-666666666666',
  student_id: backendEnrollment.student_id,
  lesson_id: backendLesson.id,
  is_completed: true,
  completed_at: '2026-11-21T10:00:00Z',
}

export const backendCourseProgress: BackendCourseProgress = {
  course_id: backendCourse.id,
  total_lessons: 4,
  completed_lessons: 2,
  completion_percentage: 50,
  is_completed: false,
}

export const backendQuizSummary: BackendQuizSummary = {
  id: '77777777-7777-4777-8777-777777777777',
  course_id: backendCourse.id,
  lesson_id: backendLesson.id,
  title: 'Grammar Check',
  description: 'Check your understanding of present and past simple.',
  time_limit_minutes: 5,
  max_attempts: 2,
  is_published: true,
  created_at: '2026-11-20T10:00:00Z',
  updated_at: '2026-11-20T10:00:00Z',
}

export const backendQuizAttempt: BackendQuizAttempt = {
  id: '88888888-8888-4888-8888-888888888888',
  quiz_id: backendQuizSummary.id,
  student_id: backendEnrollment.student_id,
  started_at: '2026-11-21T10:00:00Z',
  submitted_at: null,
  score: null,
  status: 'in_progress',
}

export const backendQuestionOptionOne = {
  id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  option_text: 'Use it for habits and facts.',
}

export const backendQuestionOptionTwo = {
  id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
  option_text: 'Use it only for finished actions.',
}

export const backendStudentQuiz: BackendStudentQuiz = {
  id: backendQuizSummary.id,
  course_id: backendQuizSummary.course_id,
  lesson_id: backendQuizSummary.lesson_id,
  title: backendQuizSummary.title,
  description: backendQuizSummary.description,
  time_limit_minutes: backendQuizSummary.time_limit_minutes,
  max_attempts: backendQuizSummary.max_attempts,
  questions: [
    {
      id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
      quiz_id: backendQuizSummary.id,
      question_text: 'Which sentence uses present simple correctly?',
      question_type: 'multiple_choice',
      points: 1,
      order: 1,
      options: [backendQuestionOptionOne, backendQuestionOptionTwo],
    },
    {
      id: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
      quiz_id: backendQuizSummary.id,
      question_text: 'The Past Simple describes finished actions.',
      question_type: 'true_false',
      points: 1,
      order: 2,
      options: [
        { id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee', option_text: 'True' },
        { id: 'ffffffff-ffff-4fff-8fff-ffffffffffff', option_text: 'False' },
      ],
    },
    {
      id: '11111111-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      quiz_id: backendQuizSummary.id,
      question_text: 'Write one sentence about your plans.',
      question_type: 'short_answer',
      points: 2,
      order: 3,
      options: [],
    },
  ],
}

export const backendAttemptAnswer: BackendAttemptAnswer = {
  id: '22222222-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  attempt_id: backendQuizAttempt.id,
  question_id: backendStudentQuiz.questions[0].id,
  selected_option_id: backendQuestionOptionOne.id,
  answer_text: null,
  is_correct: true,
  points_awarded: 1,
}

export const teacherUserId = '22222222-2222-4222-8222-222222222222'

export const backendTeacherCourse: BackendCourse = {
  ...backendCourse,
  teacher_id: teacherUserId,
  is_published: true,
}

export const backendTeacherDraftCourse: BackendCourse = {
  ...backendTeacherCourse,
  id: '12121212-1212-4121-8121-121212121212',
  title: 'Business English Draft',
  description: null,
  is_published: false,
}

export const backendTeacherLesson = {
  id: backendLesson.id,
  course_id: backendCourse.id,
  title: backendLesson.title,
  description: backendLesson.description,
  content: backendLesson.content,
  order: backendLesson.order,
  is_published: true,
}

export const backendTeacherQuiz = {
  ...backendQuizSummary,
  is_published: true,
  created_at: '2026-11-20T10:00:00Z',
  updated_at: '2026-11-21T10:00:00Z',
}

export const backendTeacherQuestion = backendStudentQuiz.questions[0]

export const backendTeacherOption = {
  id: backendQuestionOptionOne.id,
  question_id: backendTeacherQuestion.id,
  option_text: backendQuestionOptionOne.option_text,
  is_correct: true,
}

export const backendSubmittedQuizAttempt: BackendQuizAttempt = {
  ...backendQuizAttempt,
  status: 'submitted',
  submitted_at: '2026-11-21T10:05:00Z',
  score: 1,
}

export const backendRecentQuizAttempt: BackendQuizAttempt = {
  ...backendQuizAttempt,
  id: '88888888-8888-4888-8888-888888888889',
  started_at: '2026-11-22T10:00:00Z',
  submitted_at: '2026-11-22T10:05:00Z',
  score: 4,
  status: 'submitted',
}

export const adminUserId = '99999999-9999-4999-8999-999999999999'

export const backendAdminUser: BackendAdminUser = {
  id: adminUserId,
  email: 'admin@example.com',
  first_name: 'Admin',
  last_name: 'User',
  role: 'admin',
  is_active: true,
}

export const backendStudentUser: BackendAdminUser = {
  id: backendEnrollment.student_id,
  email: 'student@example.com',
  first_name: 'Student',
  last_name: 'User',
  role: 'student',
  is_active: true,
}

export const backendTeacherUser: BackendAdminUser = {
  id: teacherUserId,
  email: 'teacher@example.com',
  first_name: 'Teacher',
  last_name: 'User',
  role: 'teacher',
  is_active: true,
}

export const backendAdminCourse: BackendAdminCourse = {
  id: backendCourse.id,
  title: backendCourse.title,
  description: backendCourse.description,
  teacher_id: teacherUserId,
  is_published: true,
}

export const backendAdminDraftCourse: BackendAdminCourse = {
  id: backendTeacherDraftCourse.id,
  title: backendTeacherDraftCourse.title,
  description: backendTeacherDraftCourse.description,
  teacher_id: teacherUserId,
  is_published: false,
}

export const backendAdminStats: BackendPlatformStats = {
  total_users: 3,
  total_students: 1,
  total_teachers: 1,
  total_admins: 1,
  active_users: 3,
  total_courses: 2,
  published_courses: 1,
  total_enrollments: 1,
  total_assignments: 2,
  total_submissions: 1,
  total_quizzes: 1,
  total_quiz_attempts: 1,
}

export const backendAdminSubmission: BackendAdminSubmission = {
  id: 'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAAAA',
  assignment_id: 'BBBBBBBB-BBBB-4BBB-8BBB-BBBBBBBBBBBB',
  student_id: backendEnrollment.student_id,
  content: 'I will travel to London.',
  submitted_at: '2026-11-21T10:05:00Z',
  score: 8,
  feedback: 'Good sentence.',
  graded_at: '2026-11-22T10:05:00Z',
}
