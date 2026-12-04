import {
  toAttemptAnswer,
  toQuizAttempt,
  type AttemptAnswer,
  type BackendAttemptAnswer,
  type BackendQuizAttempt,
  type QuizAttempt,
} from '@/features/quiz/types'

export type TeacherQuestionType = 'multiple_choice' | 'true_false' | 'short_answer'

export interface BackendTeacherCourse {
  id: string
  title: string
  description: string | null
  teacher_id: string
  is_published: boolean
  is_enrolled: boolean
}

export interface TeacherCourse {
  id: string
  title: string
  description: string | null
  teacherId: string
  isPublished: boolean
}

export function toTeacherCourse(course: BackendTeacherCourse): TeacherCourse {
  return {
    id: course.id,
    title: course.title,
    description: course.description,
    teacherId: course.teacher_id,
    isPublished: course.is_published,
  }
}

export interface BackendTeacherLesson {
  id: string
  course_id: string
  title: string
  description: string | null
  content: string | null
  order: number
  is_published: boolean
}

export interface TeacherLesson {
  id: string
  courseId: string
  title: string
  description: string | null
  content: string | null
  order: number
  isPublished: boolean
}

export function toTeacherLesson(lesson: BackendTeacherLesson): TeacherLesson {
  return {
    id: lesson.id,
    courseId: lesson.course_id,
    title: lesson.title,
    description: lesson.description,
    content: lesson.content,
    order: lesson.order,
    isPublished: lesson.is_published,
  }
}

export interface BackendTeacherQuiz {
  id: string
  course_id: string
  lesson_id: string | null
  title: string
  description: string | null
  time_limit_minutes: number | null
  max_attempts: number
  is_published: boolean
  created_at: string
  updated_at: string
}

export interface TeacherQuiz {
  id: string
  courseId: string
  lessonId: string | null
  title: string
  description: string | null
  timeLimitMinutes: number | null
  maxAttempts: number
  isPublished: boolean
  createdAt: string
  updatedAt: string
}

export function toTeacherQuiz(quiz: BackendTeacherQuiz): TeacherQuiz {
  return {
    id: quiz.id,
    courseId: quiz.course_id,
    lessonId: quiz.lesson_id,
    title: quiz.title,
    description: quiz.description,
    timeLimitMinutes: quiz.time_limit_minutes,
    maxAttempts: quiz.max_attempts,
    isPublished: quiz.is_published,
    createdAt: quiz.created_at,
    updatedAt: quiz.updated_at,
  }
}

export interface BackendTeacherQuestion {
  id: string
  quiz_id: string
  question_text: string
  question_type: TeacherQuestionType
  points: number
  order: number
}

export interface TeacherQuestion {
  id: string
  quizId: string
  questionText: string
  questionType: TeacherQuestionType
  points: number
  order: number
}

export function toTeacherQuestion(question: BackendTeacherQuestion): TeacherQuestion {
  return {
    id: question.id,
    quizId: question.quiz_id,
    questionText: question.question_text,
    questionType: question.question_type,
    points: question.points,
    order: question.order,
  }
}

export interface BackendTeacherOption {
  id: string
  question_id: string
  option_text: string
  is_correct: boolean
}

export interface TeacherQuizOption {
  id: string
  questionId: string
  optionText: string
  isCorrect: boolean
}

export function toTeacherOption(option: BackendTeacherOption): TeacherQuizOption {
  return {
    id: option.id,
    questionId: option.question_id,
    optionText: option.option_text,
    isCorrect: option.is_correct,
  }
}

export interface CourseCreatePayload {
  title: string
  description?: string
}

export interface CourseUpdatePayload {
  title?: string
  description?: string
  isPublished?: boolean
}

export interface LessonCreatePayload {
  title: string
  description?: string
  content?: string
  order: number
}

export interface LessonUpdatePayload {
  title?: string
  description?: string
  content?: string
  order?: number
  isPublished?: boolean
}

export interface QuizCreatePayload {
  title: string
  description?: string
  lessonId?: string | null
  timeLimitMinutes?: number | null
  maxAttempts: number
}

export interface QuizUpdatePayload {
  title?: string
  description?: string
  lessonId?: string | null
  timeLimitMinutes?: number | null
  maxAttempts?: number
  isPublished?: boolean
}

export interface QuestionCreatePayload {
  questionText: string
  questionType: TeacherQuestionType
  points: number
  order: number
}

export interface QuestionUpdatePayload {
  questionText?: string
  points?: number
  order?: number
}

export interface OptionCreatePayload {
  optionText: string
  isCorrect: boolean
}

export interface OptionUpdatePayload {
  optionText?: string
  isCorrect?: boolean
}

export interface AnswerGradePayload {
  isCorrect: boolean
  pointsAwarded: number
}

export {
  toAttemptAnswer,
  toQuizAttempt,
  type AttemptAnswer,
  type BackendAttemptAnswer,
  type BackendQuizAttempt,
  type QuizAttempt,
}
