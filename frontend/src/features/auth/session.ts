import { createContext, useContext } from 'react'

import type {
  AuthSession,
  AuthUser,
  LoginRequest,
  RegisterRequest,
  UserRole,
} from './types'

export type AuthContextValue = AuthSession & {
  role: UserRole | null
  login: (payload: LoginRequest) => Promise<AuthUser>
  register: (payload: RegisterRequest) => Promise<AuthUser>
  logout: () => Promise<void>
  updateUser: (user: AuthUser) => void
  clearSession: () => void
}

export const initializingAuthSession: AuthSession = {
  status: 'initializing',
  user: null,
}

export const defaultAuthSession: AuthSession = {
  status: 'unauthenticated',
  user: null,
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
