import { lazy, Suspense, type ComponentType } from 'react'
import {
  createBrowserRouter,
  Outlet,
  type RouteObject,
} from 'react-router'

import { AppIndexRedirect } from '@/app/guards/AppIndexRedirect'
import { RequireAuth } from '@/app/guards/RequireAuth'
import { RequireRole } from '@/app/guards/RequireRole'
import { AppShell } from '@/app/layouts/AppShell'
import { PublicLayout } from '@/app/layouts/PublicLayout'
import { LoadingState } from '@/components/ui/LoadingState'
import { AdminActivityPage } from '@/features/admin/AdminActivityPage'
import { AdminCourseDetailsPage } from '@/features/admin/AdminCourseDetailsPage'
import { AdminCoursesPage } from '@/features/admin/AdminCoursesPage'
import { AdminDashboardPage } from '@/features/admin/AdminDashboardPage'
import { AdminUserDetailsPage } from '@/features/admin/AdminUserDetailsPage'
import { AdminUsersPage } from '@/features/admin/AdminUsersPage'
import { LoginPage } from '@/features/auth/LoginPage'
import { RegisterPage } from '@/features/auth/RegisterPage'
import { CourseCatalogPage } from '@/features/courses/CourseCatalogPage'
import { CourseDetailsPage } from '@/features/courses/CourseDetailsPage'
import { MyLearningPage } from '@/features/courses/MyLearningPage'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { LessonViewRoute } from '@/features/lessons/LessonViewPage'
import { ProfilePage } from '@/features/profile/ProfilePage'
import { CourseQuizzesPage } from '@/features/quiz/CourseQuizzesPage'
import { QuizAttemptHistoryPage } from '@/features/quiz/QuizAttemptHistoryPage'
import { QuizInstructionsPage } from '@/features/quiz/QuizInstructionsPage'
import { QuizResultsPage } from '@/features/quiz/QuizResultsPage'
import { QuizTakingRoute } from '@/features/quiz/QuizTakingPage'
import { TeacherCourseWorkspacePage } from '@/features/teacher/TeacherCourseWorkspacePage'
import { TeacherCoursesPage } from '@/features/teacher/TeacherCoursesPage'
import { TeacherLessonEditorPage } from '@/features/teacher/TeacherLessonEditorPage'
import { TeacherQuizAttemptsPage } from '@/features/teacher/TeacherQuizAttemptsPage'
import { TeacherQuizBuilderPage } from '@/features/teacher/TeacherQuizBuilderPage'
import { HomePage } from '@/pages/HomePage'
import { NotFoundPage } from '@/pages/NotFoundPage'

const useEagerPages =
  import.meta.env.MODE === 'test' || Boolean(import.meta.env.VITEST)

function lazyRoute<T extends ComponentType>(
  name: string,
  loader: () => Promise<Record<string, T>>,
  eager: T,
) {
  if (useEagerPages) return eager
  return lazy(() => loader().then((module) => ({ default: module[name] })))
}

const LazyHomePage = lazyRoute(
  'HomePage',
  () => import('@/pages/HomePage'),
  HomePage,
)
const LazyLoginPage = lazyRoute(
  'LoginPage',
  () => import('@/features/auth/LoginPage'),
  LoginPage,
)
const LazyRegisterPage = lazyRoute(
  'RegisterPage',
  () => import('@/features/auth/RegisterPage'),
  RegisterPage,
)
const LazyNotFoundPage = lazyRoute(
  'NotFoundPage',
  () => import('@/pages/NotFoundPage'),
  NotFoundPage,
)
const LazyDashboardPage = lazyRoute(
  'DashboardPage',
  () => import('@/features/dashboard/DashboardPage'),
  DashboardPage,
)
const LazyProfilePage = lazyRoute(
  'ProfilePage',
  () => import('@/features/profile/ProfilePage'),
  ProfilePage,
)
const LazyCourseCatalogPage = lazyRoute(
  'CourseCatalogPage',
  () => import('@/features/courses/CourseCatalogPage'),
  CourseCatalogPage,
)
const LazyMyLearningPage = lazyRoute(
  'MyLearningPage',
  () => import('@/features/courses/MyLearningPage'),
  MyLearningPage,
)
const LazyCourseDetailsPage = lazyRoute(
  'CourseDetailsPage',
  () => import('@/features/courses/CourseDetailsPage'),
  CourseDetailsPage,
)
const LazyLessonViewRoute = lazyRoute(
  'LessonViewRoute',
  () => import('@/features/lessons/LessonViewPage'),
  LessonViewRoute,
)
const LazyCourseQuizzesPage = lazyRoute(
  'CourseQuizzesPage',
  () => import('@/features/quiz/CourseQuizzesPage'),
  CourseQuizzesPage,
)
const LazyQuizInstructionsPage = lazyRoute(
  'QuizInstructionsPage',
  () => import('@/features/quiz/QuizInstructionsPage'),
  QuizInstructionsPage,
)
const LazyQuizAttemptHistoryPage = lazyRoute(
  'QuizAttemptHistoryPage',
  () => import('@/features/quiz/QuizAttemptHistoryPage'),
  QuizAttemptHistoryPage,
)
const LazyQuizTakingRoute = lazyRoute(
  'QuizTakingRoute',
  () => import('@/features/quiz/QuizTakingPage'),
  QuizTakingRoute,
)
const LazyQuizResultsPage = lazyRoute(
  'QuizResultsPage',
  () => import('@/features/quiz/QuizResultsPage'),
  QuizResultsPage,
)
const LazyTeacherCoursesPage = lazyRoute(
  'TeacherCoursesPage',
  () => import('@/features/teacher/TeacherCoursesPage'),
  TeacherCoursesPage,
)
const LazyTeacherCourseWorkspacePage = lazyRoute(
  'TeacherCourseWorkspacePage',
  () => import('@/features/teacher/TeacherCourseWorkspacePage'),
  TeacherCourseWorkspacePage,
)
const LazyTeacherLessonEditorPage = lazyRoute(
  'TeacherLessonEditorPage',
  () => import('@/features/teacher/TeacherLessonEditorPage'),
  TeacherLessonEditorPage,
)
const LazyTeacherQuizBuilderPage = lazyRoute(
  'TeacherQuizBuilderPage',
  () => import('@/features/teacher/TeacherQuizBuilderPage'),
  TeacherQuizBuilderPage,
)
const LazyTeacherQuizAttemptsPage = lazyRoute(
  'TeacherQuizAttemptsPage',
  () => import('@/features/teacher/TeacherQuizAttemptsPage'),
  TeacherQuizAttemptsPage,
)
const LazyAdminDashboardPage = lazyRoute(
  'AdminDashboardPage',
  () => import('@/features/admin/AdminDashboardPage'),
  AdminDashboardPage,
)
const LazyAdminUsersPage = lazyRoute(
  'AdminUsersPage',
  () => import('@/features/admin/AdminUsersPage'),
  AdminUsersPage,
)
const LazyAdminUserDetailsPage = lazyRoute(
  'AdminUserDetailsPage',
  () => import('@/features/admin/AdminUserDetailsPage'),
  AdminUserDetailsPage,
)
const LazyAdminCoursesPage = lazyRoute(
  'AdminCoursesPage',
  () => import('@/features/admin/AdminCoursesPage'),
  AdminCoursesPage,
)
const LazyAdminCourseDetailsPage = lazyRoute(
  'AdminCourseDetailsPage',
  () => import('@/features/admin/AdminCourseDetailsPage'),
  AdminCourseDetailsPage,
)
const LazyAdminActivityPage = lazyRoute(
  'AdminActivityPage',
  () => import('@/features/admin/AdminActivityPage'),
  AdminActivityPage,
)

const routeLoadingFallback = (
  <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
    <LoadingState label="Loading page" />
  </div>
)

const pageRoutes: RouteObject[] = [
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: <LazyHomePage /> },
      { path: '/login', element: <LazyLoginPage /> },
      { path: '/register', element: <LazyRegisterPage /> },
      { path: '*', element: <LazyNotFoundPage /> },
    ],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        path: '/app',
        element: <AppShell />,
        children: [
          { index: true, element: <AppIndexRedirect /> },
          { path: 'dashboard', element: <LazyDashboardPage /> },
          { path: 'profile', element: <LazyProfilePage /> },
          {
            element: <RequireRole allowedRoles={['student']} />,
            children: [
              { path: 'student/catalog', element: <LazyCourseCatalogPage /> },
              { path: 'student/my-learning', element: <LazyMyLearningPage /> },
              {
                path: 'student/courses/:courseId',
                element: <LazyCourseDetailsPage />,
              },
              {
                path: 'student/courses/:courseId/lessons/:lessonId',
                element: <LazyLessonViewRoute />,
              },
              {
                path: 'student/courses/:courseId/quizzes',
                element: <LazyCourseQuizzesPage />,
              },
              {
                path: 'student/quizzes/:quizId',
                element: <LazyQuizInstructionsPage />,
              },
              {
                path: 'student/quizzes/:quizId/attempts',
                element: <LazyQuizAttemptHistoryPage />,
              },
              {
                path: 'student/quizzes/:quizId/attempts/:attemptId',
                element: <LazyQuizTakingRoute />,
              },
              {
                path: 'student/quizzes/:quizId/attempts/:attemptId/results',
                element: <LazyQuizResultsPage />,
              },
            ],
          },
          {
            element: <RequireRole allowedRoles={['teacher']} />,
            children: [
              { path: 'teacher/courses', element: <LazyTeacherCoursesPage /> },
              {
                path: 'teacher/courses/:courseId',
                element: <LazyTeacherCourseWorkspacePage />,
              },
              {
                path: 'teacher/courses/:courseId/lessons/:lessonId',
                element: <LazyTeacherLessonEditorPage />,
              },
              {
                path: 'teacher/courses/:courseId/quizzes/:quizId',
                element: <LazyTeacherQuizBuilderPage />,
              },
              {
                path: 'teacher/courses/:courseId/quizzes/:quizId/attempts',
                element: <LazyTeacherQuizAttemptsPage />,
              },
            ],
          },
          {
            element: <RequireRole allowedRoles={['admin']} />,
            children: [
              { path: 'admin', element: <LazyAdminDashboardPage /> },
              { path: 'admin/users', element: <LazyAdminUsersPage /> },
              {
                path: 'admin/users/:userId',
                element: <LazyAdminUserDetailsPage />,
              },
              { path: 'admin/courses', element: <LazyAdminCoursesPage /> },
              {
                path: 'admin/courses/:courseId',
                element: <LazyAdminCourseDetailsPage />,
              },
              { path: 'admin/activity', element: <LazyAdminActivityPage /> },
            ],
          },
        ],
      },
    ],
  },
]

export const routes: RouteObject[] = [
  {
    element: (
      <Suspense fallback={routeLoadingFallback}>
        <Outlet />
      </Suspense>
    ),
    children: pageRoutes,
  },
]

export const router = createBrowserRouter(routes)
