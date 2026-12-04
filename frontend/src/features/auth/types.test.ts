import { describe, expect, expectTypeOf, it } from 'vitest'

import {
  USER_ROLES,
  toAuthUser,
  type AccessTokenResponse,
  type AuthUserResponse,
  type UserRole,
} from './types'

describe('auth types', () => {
  it('uses lowercase backend roles', () => {
    expect(USER_ROLES).toEqual(['student', 'teacher', 'admin'])
    expectTypeOf<UserRole>().toEqualTypeOf<'student' | 'teacher' | 'admin'>()
  })

  it('maps backend user responses to UI auth users', () => {
    const user: AuthUserResponse = {
      id: '1',
      email: 'student@example.com',
      first_name: 'Student',
      last_name: 'User',
      role: 'student',
      is_active: true,
    }

    expect(toAuthUser(user)).toEqual({
      id: '1',
      email: 'student@example.com',
      firstName: 'Student',
      lastName: 'User',
      role: 'student',
      isActive: true,
    })
  })

  it('does not include a refresh token in access-token responses', () => {
    expectTypeOf<AccessTokenResponse>().toEqualTypeOf<{
      access_token: string
      token_type: string
    }>()
  })
})
