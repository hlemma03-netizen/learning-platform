import { apiClient } from '@/lib/api/client'
import { unwrap } from '@/lib/api/unwrap'

import {
  toAttemptAnswer,
  toQuizAttempt,
  type BackendAttemptAnswer,
  type BackendQuizAttempt,
  toTeacherCourse,
  toTeacherLesson,
  toTeacherOption,
  toTeacherQuestion,
  toTeacherQuiz,
  type AnswerGradePayload,
  type AttemptAnswer,
  type BackendTeacherCourse,
  type BackendTeacherLesson,
  type BackendTeacherOption,
  type BackendTeacherQuestion,
  type BackendTeacherQuiz,
  type CourseCreatePayload,
  type CourseUpdatePayload,
  type LessonCreatePayload,
  type LessonUpdatePayload,
  type OptionCreatePayload,
  type OptionUpdatePayload,
  type QuestionCreatePayload,
  type QuestionUpdatePayload,
  type QuizAttempt,
  type QuizCreatePayload,
  type QuizUpdatePayload,
  type TeacherCourse,
  type TeacherLesson,
  type TeacherQuiz,
  type TeacherQuestion,
  type TeacherQuizOption,
} from './types'

export async function getTeacherCourses(): Promise<TeacherCourse[]> {
  const courses = await unwrap(apiClient.get<BackendTeacherCourse[]>('/courses/my-courses'))
  return courses.map(toTeacherCourse)
}

export async function getTeacherCourse(courseId: string): Promise<TeacherCourse> {
  const course = await unwrap(
    apiClient.get<BackendTeacherCourse>(`/courses/teacher/${courseId}`),
  )
  return toTeacherCourse(course)
}

export async function createCourse(payload: CourseCreatePayload): Promise<TeacherCourse> {
  const course = await unwrap(
    apiClient.post<BackendTeacherCourse>('/courses/', {
      title: payload.title,
      description: payload.description,
    }),
  )
  return toTeacherCourse(course)
}

export async function updateCourse(
  courseId: string,
  payload: CourseUpdatePayload,
): Promise<TeacherCourse> {
  const body: Record<string, unknown> = {}
  if (payload.title !== undefined) body.title = payload.title
  if (payload.description !== undefined) body.description = payload.description
  if (payload.isPublished !== undefined) body.is_published = payload.isPublished
  const course = await unwrap(
    apiClient.patch<BackendTeacherCourse>(`/courses/${courseId}`, body),
  )
  return toTeacherCourse(course)
}

export async function deleteCourse(courseId: string): Promise<void> {
  await unwrap(apiClient.delete(`/courses/${courseId}`))
}

export async function getTeacherLessons(courseId: string): Promise<TeacherLesson[]> {
  const lessons = await unwrap(
    apiClient.get<BackendTeacherLesson[]>(`/lessons/course/${courseId}`),
  )
  return lessons.map(toTeacherLesson)
}

export async function createLesson(
  courseId: string,
  payload: LessonCreatePayload,
): Promise<TeacherLesson> {
  const lesson = await unwrap(
    apiClient.post<BackendTeacherLesson>(`/lessons/course/${courseId}`, {
      title: payload.title,
      description: payload.description,
      content: payload.content,
      order: payload.order,
    }),
  )
  return toTeacherLesson(lesson)
}

export async function updateLesson(
  lessonId: string,
  payload: LessonUpdatePayload,
): Promise<TeacherLesson> {
  const body: Record<string, unknown> = {}
  if (payload.title !== undefined) body.title = payload.title
  if (payload.description !== undefined) body.description = payload.description
  if (payload.content !== undefined) body.content = payload.content
  if (payload.order !== undefined) body.order = payload.order
  if (payload.isPublished !== undefined) body.is_published = payload.isPublished
  const lesson = await unwrap(
    apiClient.patch<BackendTeacherLesson>(`/lessons/${lessonId}`, body),
  )
  return toTeacherLesson(lesson)
}

export async function deleteLesson(lessonId: string): Promise<void> {
  await unwrap(apiClient.delete(`/lessons/${lessonId}`))
}

export async function getTeacherQuizzes(courseId: string): Promise<TeacherQuiz[]> {
  const quizzes = await unwrap(
    apiClient.get<BackendTeacherQuiz[]>(`/quizzes/course/${courseId}`),
  )
  return quizzes.map(toTeacherQuiz)
}

export async function getTeacherQuiz(quizId: string): Promise<TeacherQuiz> {
  const quiz = await unwrap(
    apiClient.get<BackendTeacherQuiz>(`/quizzes/teacher/${quizId}`),
  )
  return toTeacherQuiz(quiz)
}

export async function createQuiz(
  courseId: string,
  payload: QuizCreatePayload,
): Promise<TeacherQuiz> {
  const body: Record<string, unknown> = {
    title: payload.title,
    max_attempts: payload.maxAttempts,
  }
  if (payload.description !== undefined) body.description = payload.description
  if (payload.lessonId !== undefined) body.lesson_id = payload.lessonId
  if (payload.timeLimitMinutes !== undefined) {
    body.time_limit_minutes = payload.timeLimitMinutes
  }
  const quiz = await unwrap(
    apiClient.post<BackendTeacherQuiz>(`/quizzes/course/${courseId}`, body),
  )
  return toTeacherQuiz(quiz)
}

export async function updateQuiz(
  quizId: string,
  payload: QuizUpdatePayload,
): Promise<TeacherQuiz> {
  const body: Record<string, unknown> = {}
  if (payload.title !== undefined) body.title = payload.title
  if (payload.description !== undefined) body.description = payload.description
  if (payload.lessonId !== undefined) body.lesson_id = payload.lessonId
  if (payload.timeLimitMinutes !== undefined) {
    body.time_limit_minutes = payload.timeLimitMinutes
  }
  if (payload.maxAttempts !== undefined) body.max_attempts = payload.maxAttempts
  if (payload.isPublished !== undefined) body.is_published = payload.isPublished
  const quiz = await unwrap(apiClient.patch<BackendTeacherQuiz>(`/quizzes/${quizId}`, body))
  return toTeacherQuiz(quiz)
}

export async function deleteQuiz(quizId: string): Promise<void> {
  await unwrap(apiClient.delete(`/quizzes/${quizId}`))
}

export async function getTeacherQuestions(quizId: string): Promise<TeacherQuestion[]> {
  const questions = await unwrap(
    apiClient.get<BackendTeacherQuestion[]>(`/quizzes/${quizId}/questions`),
  )
  return questions.map(toTeacherQuestion)
}

export async function createQuestion(
  quizId: string,
  payload: QuestionCreatePayload,
): Promise<TeacherQuestion> {
  const question = await unwrap(
    apiClient.post<BackendTeacherQuestion>(`/quizzes/${quizId}/questions`, {
      question_text: payload.questionText,
      question_type: payload.questionType,
      points: payload.points,
      order: payload.order,
    }),
  )
  return toTeacherQuestion(question)
}

export async function updateQuestion(
  questionId: string,
  payload: QuestionUpdatePayload,
): Promise<TeacherQuestion> {
  const body: Record<string, unknown> = {}
  if (payload.questionText !== undefined) body.question_text = payload.questionText
  if (payload.points !== undefined) body.points = payload.points
  if (payload.order !== undefined) body.order = payload.order
  const question = await unwrap(
    apiClient.patch<BackendTeacherQuestion>(`/quizzes/questions/${questionId}`, body),
  )
  return toTeacherQuestion(question)
}

export async function deleteQuestion(questionId: string): Promise<void> {
  await unwrap(apiClient.delete(`/quizzes/questions/${questionId}`))
}

export async function getTeacherOptions(
  questionId: string,
): Promise<TeacherQuizOption[]> {
  const options = await unwrap(
    apiClient.get<BackendTeacherOption[]>(`/quizzes/questions/${questionId}/options`),
  )
  return options.map(toTeacherOption)
}

export async function createOption(
  questionId: string,
  payload: OptionCreatePayload,
): Promise<TeacherQuizOption> {
  const option = await unwrap(
    apiClient.post<BackendTeacherOption>(`/quizzes/questions/${questionId}/options`, {
      option_text: payload.optionText,
      is_correct: payload.isCorrect,
    }),
  )
  return toTeacherOption(option)
}

export async function updateOption(
  optionId: string,
  payload: OptionUpdatePayload,
): Promise<TeacherQuizOption> {
  const body: Record<string, unknown> = {}
  if (payload.optionText !== undefined) body.option_text = payload.optionText
  if (payload.isCorrect !== undefined) body.is_correct = payload.isCorrect
  const option = await unwrap(
    apiClient.patch<BackendTeacherOption>(`/quizzes/options/${optionId}`, body),
  )
  return toTeacherOption(option)
}

export async function deleteOption(optionId: string): Promise<void> {
  await unwrap(apiClient.delete(`/quizzes/options/${optionId}`))
}

export async function getTeacherQuizAttempts(quizId: string): Promise<QuizAttempt[]> {
  const attempts = await unwrap(
    apiClient.get<BackendQuizAttempt[]>(`/quiz-attempts/quiz/${quizId}`),
  )
  return attempts.map(toQuizAttempt)
}

export async function getTeacherAttemptAnswers(
  attemptId: string,
): Promise<AttemptAnswer[]> {
  const answers = await unwrap(
    apiClient.get<BackendAttemptAnswer[]>(
      `/quiz-attempts/teacher/${attemptId}/answers`,
    ),
  )
  return answers.map(toAttemptAnswer)
}

export async function gradeAnswer(
  answerId: string,
  payload: AnswerGradePayload,
): Promise<AttemptAnswer> {
  const answer = await unwrap(
    apiClient.patch<BackendAttemptAnswer>(
      `/quiz-attempts/answers/${answerId}/grade`,
      {
        is_correct: payload.isCorrect,
        points_awarded: payload.pointsAwarded,
      },
    ),
  )
  return toAttemptAnswer(answer)
}
