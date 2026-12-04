import { useQueryClient } from '@tanstack/react-query'
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'

import { clearAuthenticatedQueries } from './authCache'
import { accessTokenStore } from './accessToken'
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  refreshAccessTokenOnce,
  registerUser,
} from './authApi'
import {
  AuthContext,
  defaultAuthSession,
  initializingAuthSession,
  type AuthContextValue,
} from './session'
import { subscribeToSessionExpired } from './sessionEvents'
import type {
  AuthSession,
  AuthUser,
  LoginRequest,
  RegisterRequest,
} from './types'
import { toAuthUser } from './types'

interface AuthProviderProps {
  children: ReactNode
  initialSession?: AuthSession
}

export function AuthProvider({ children, initialSession }: AuthProviderProps) {
  const queryClient = useQueryClient()
  const [session, setSession] = useState<AuthSession>(
    initialSession ?? initializingAuthSession,
  )
  const initializationRef = useRef<Promise<void> | null>(null)

  const clearSessionState = useCallback(() => {
    accessTokenStore.clear()
    clearAuthenticatedQueries(queryClient)
    setSession(defaultAuthSession)
  }, [queryClient])

  const initializeSession = useCallback(() => {
    if (initializationRef.current) return initializationRef.current

    const operation = (async () => {
      accessTokenStore.clear()
      clearAuthenticatedQueries(queryClient)

      try {
        const { access_token } = await refreshAccessTokenOnce()
        accessTokenStore.set(access_token)
        const user = toAuthUser(await getCurrentUser({ skipAuthRefresh: true }))
        setSession({ status: 'authenticated', user })
      } catch {
        clearSessionState()
      }
    })()

    initializationRef.current = operation
    return operation
  }, [clearSessionState, queryClient])

  useEffect(() => {
    if (initialSession) return
    void initializeSession()
  }, [initializeSession, initialSession])

  useEffect(() => subscribeToSessionExpired(clearSessionState), [clearSessionState])

  const login = useCallback(
    async (payload: LoginRequest) => {
      clearSessionState()
      const { access_token } = await loginUser(payload)
      accessTokenStore.set(access_token)

      try {
        const user = toAuthUser(await getCurrentUser())
        setSession({ status: 'authenticated', user })
        return user
      } catch (error) {
        clearSessionState()
        throw error
      }
    },
    [clearSessionState],
  )

  const register = useCallback(
    async (payload: RegisterRequest) => {
      const user = toAuthUser(await registerUser(payload))
      clearAuthenticatedQueries(queryClient)
      return user
    },
    [queryClient],
  )

  const logout = useCallback(async () => {
    try {
      await logoutUser()
    } catch {
      clearSessionState()
      return
    }
    clearSessionState()
  }, [clearSessionState])

  const updateUser = useCallback((user: AuthUser) => {
    setSession({ status: 'authenticated', user })
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      ...session,
      role: session.user?.role ?? null,
      login,
      register,
      logout,
      updateUser,
      clearSession: clearSessionState,
    }),
    [session, login, register, logout, updateUser, clearSessionState],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
