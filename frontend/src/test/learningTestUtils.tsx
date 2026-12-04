import { render } from '@testing-library/react'
import { QueryClientProvider } from '@tanstack/react-query'
import { createMemoryRouter, RouterProvider } from 'react-router'

import { routes } from '@/app/router'
import { accessTokenStore } from '@/features/auth/accessToken'
import { AuthProvider } from '@/features/auth/AuthProvider'
import type { AuthSession } from '@/features/auth/types'
import { installAuthInterceptors } from '@/lib/api/authInterceptors'
import { adminUserId, backendEnrollment, teacherUserId } from '@/test/fixtures'

import { createTestQueryClient } from './testUtils'

export const studentSession: AuthSession = {
  status: 'authenticated',
  user: {
    id: backendEnrollment.student_id,
    email: 'student@example.com',
    firstName: 'Student',
    lastName: 'User',
    role: 'student',
    isActive: true,
  },
}

export const teacherSession: AuthSession = {
  status: 'authenticated',
  user: {
    id: teacherUserId,
    email: 'teacher@example.com',
    firstName: 'Teacher',
    lastName: 'User',
    role: 'teacher',
    isActive: true,
  },
}

export const adminSession: AuthSession = {
  status: 'authenticated',
  user: {
    id: adminUserId,
    email: 'admin@example.com',
    firstName: 'Admin',
    lastName: 'User',
    role: 'admin',
    isActive: true,
  },
}

type RouterEntry = string | { pathname: string; search?: string; state?: unknown }

export function renderLearningRoute(
  initialEntry: RouterEntry,
  initialSession: AuthSession = studentSession,
) {
  installAuthInterceptors()
  accessTokenStore.set('test-token')

  const queryClient = createTestQueryClient()
  const router = createMemoryRouter(routes, {
    initialEntries: [initialEntry as never],
  })

  const result = render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider initialSession={initialSession}>
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>,
  )

  return { ...result, queryClient }
}
