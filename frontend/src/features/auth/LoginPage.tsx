import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router'

import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { PageHeading } from '@/components/ui/PageHeading'
import { PasswordField } from '@/components/ui/PasswordField'
import { isApiError } from '@/lib/api/error'

import { getDashboardPath, getSafeReturnPath } from './dashboard'
import { useAuth } from './session'

interface FieldErrors {
  email?: string
  password?: string
}

function getLocationState(state: unknown) {
  if (typeof state !== 'object' || state === null) return {}
  return state as { from?: unknown; registered?: unknown }
}

function validateLogin(email: string, password: string) {
  const errors: FieldErrors = {}
  if (!email.trim()) errors.email = 'Email is required.'
  if (!password) errors.password = 'Password is required.'
  if (!errors.email && !/^\S+@\S+\.\S+$/.test(email.trim())) {
    errors.email = 'Enter a valid email address.'
  }
  return {
    errors,
    message:
      !email.trim() || !password
        ? 'Email and password are required.'
        : errors.email ?? null,
  }
}

export function LoginPage() {
  const { login, status, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const state = getLocationState(location.state)
  const registered = state.registered === true
  const returnPath = getSafeReturnPath(searchParams.get('redirect'))

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const error = formError || fieldErrors.email || fieldErrors.password || ''

  useEffect(() => {
    if (status !== 'authenticated') return
    navigate(returnPath ?? getDashboardPath(user?.role), { replace: true })
  }, [status, user, returnPath, navigate])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    const validation = validateLogin(email, password)
    setFieldErrors(validation.errors)
    setFormError('')
    if (validation.message) {
      setFormError(validation.message)
      return
    }

    setIsSubmitting(true)
    try {
      await login({ email: email.trim(), password })
    } catch (caught) {
      setFieldErrors({})
      setFormError(
        isApiError(caught) ? caught.message : 'Unable to sign in. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <PageHeading
        title="Sign in"
        description="Use your account to access the learning platform."
      />
      <Card className="p-6 sm:p-8">
        <form className="space-y-5" onSubmit={handleSubmit} noValidate>
          {registered ? (
            <p role="status" className="ui-success-banner">
              Account created. Sign in with your new credentials.
            </p>
          ) : null}
          <div>
            <label htmlFor="email" className="ui-label">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="ui-input"
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={error ? 'login-error' : undefined}
              disabled={isSubmitting}
            />
          </div>
          <div>
            <label htmlFor="password" className="ui-label">
              Password
            </label>
            <PasswordField
              id="password"
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={error ? 'login-error' : undefined}
              disabled={isSubmitting}
            />
          </div>
          {error ? (
            <p id="login-error" className="ui-error-banner" role="alert">
              {error}
            </p>
          ) : null}
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>
        <p className="mt-6 border-t border-border pt-5 text-sm text-muted-strong">
          No account?{' '}
          <Link to="/register" className="ui-link">
            Create one
          </Link>
        </p>
      </Card>
    </div>
  )
}
