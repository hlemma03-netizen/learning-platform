export const USER_ROLES = ['student', 'teacher', 'admin'] as const

export const MIN_PASSWORD_LENGTH = 12
export const MAX_PASSWORD_LENGTH = 256

export type UserRole = (typeof USER_ROLES)[number]

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  password: string
  first_name: string
  last_name: string
}

export interface AccessTokenResponse {
  access_token: string
  token_type: string
}

export interface AuthUserResponse {
  id: string
  email: string
  first_name: string
  last_name: string
  role: UserRole
  is_active: boolean
}

export interface UpdateProfileRequest {
  first_name?: string
  last_name?: string
}

export interface ChangePasswordRequest {
  current_password: string
  new_password: string
}

export interface MessageResponse {
  message: string
}

export interface AuthUser {
  id: string
  email: string
  firstName: string
  lastName: string
  role: UserRole
  isActive: boolean
}

export function toAuthUser(user: AuthUserResponse): AuthUser {
  return {
    id: user.id,
    email: user.email,
    firstName: user.first_name,
    lastName: user.last_name,
    role: user.role,
    isActive: user.is_active,
  }
}

export type AuthStatus = 'initializing' | 'authenticated' | 'unauthenticated'

export type AuthSession =
  | { status: 'initializing'; user: null }
  | { status: 'authenticated'; user: AuthUser }
  | { status: 'unauthenticated'; user: null }
