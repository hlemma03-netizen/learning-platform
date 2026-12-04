export const queryKeys = {
  courses: {
    all: ['user', 'courses'] as const,
    list: () => [...queryKeys.courses.all, 'list'] as const,
    detail: (id: string) => [...queryKeys.courses.all, 'detail', id] as const,
  },
  lessons: {
    all: ['user', 'lessons'] as const,
    course: (id: string) => [...queryKeys.lessons.all, 'course', id] as const,
    detail: (id: string) => [...queryKeys.lessons.all, 'detail', id] as const,
  },
  enrollments: {
    all: ['user', 'enrollments'] as const,
    list: () => [...queryKeys.enrollments.all, 'list'] as const,
    learning: () => [...queryKeys.enrollments.all, 'learning'] as const,
  },
  progress: {
    all: ['user', 'progress'] as const,
    course: (id: string) => [...queryKeys.progress.all, 'course', id] as const,
    lesson: (id: string) => [...queryKeys.progress.all, 'lesson', id] as const,
  },
  dashboard: {
    all: ['user', 'dashboard'] as const,
    student: () => [...queryKeys.dashboard.all, 'student'] as const,
  },
  quizzes: {
    all: ['user', 'quizzes'] as const,
    course: (courseId: string) =>
      [...queryKeys.quizzes.all, 'course', courseId] as const,
    detail: (quizId: string) =>
      [...queryKeys.quizzes.all, 'detail', quizId] as const,
  },
  quizAttempts: {
    all: ['user', 'quizAttempts'] as const,
    mine: () => [...queryKeys.quizAttempts.all, 'mine'] as const,
    quiz: (quizId: string) =>
      [...queryKeys.quizAttempts.all, 'quiz', quizId] as const,
    detail: (attemptId: string) =>
      [...queryKeys.quizAttempts.all, 'detail', attemptId] as const,
    answers: (attemptId: string) =>
      [...queryKeys.quizAttempts.all, 'answers', attemptId] as const,
  },
  admin: {
    all: ['user', 'admin'] as const,
    stats: () => [...queryKeys.admin.all, 'stats'] as const,
    users: () => [...queryKeys.admin.all, 'users'] as const,
    courses: () => [...queryKeys.admin.all, 'courses'] as const,
    submissions: () => [...queryKeys.admin.all, 'submissions'] as const,
    quizAttempts: () => [...queryKeys.admin.all, 'quizAttempts'] as const,
    attemptAnswers: (attemptId: string) =>
      [...queryKeys.admin.all, 'attemptAnswers', attemptId] as const,
  },
  teacher: {
    all: ['user', 'teacher'] as const,
    courses: () => [...queryKeys.teacher.all, 'courses'] as const,
    course: (courseId: string) =>
      [...queryKeys.teacher.all, 'course', courseId] as const,
    lessons: (courseId: string) =>
      [...queryKeys.teacher.all, 'lessons', courseId] as const,
    quizzes: (courseId: string) =>
      [...queryKeys.teacher.all, 'quizzes', courseId] as const,
    quiz: (quizId: string) =>
      [...queryKeys.teacher.all, 'quiz', quizId] as const,
    questions: (quizId: string) =>
      [...queryKeys.teacher.all, 'questions', quizId] as const,
    options: (questionId: string) =>
      [...queryKeys.teacher.all, 'options', questionId] as const,
    quizAttempts: (quizId: string) =>
      [...queryKeys.teacher.all, 'quizAttempts', quizId] as const,
    attemptAnswers: (attemptId: string) =>
      [...queryKeys.teacher.all, 'attemptAnswers', attemptId] as const,
  },
} as const
