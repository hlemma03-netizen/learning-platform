import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'

import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { PageHeading } from '@/components/ui/PageHeading'
import { PasswordField } from '@/components/ui/PasswordField'
import { isApiError } from '@/lib/api/error'

import { getDashboardPath } from './dashboard'
import { useAuth } from './session'
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from './types'

interface RegistrationForm {
  firstName: string
  lastName: string
  email: string
  password: string
}

type FieldErrors = Partial<Record<keyof RegistrationForm, string>>

function validateRegistration(form: RegistrationForm) {
  const errors: FieldErrors = {}
  if (!form.firstName.trim()) errors.firstName = 'First name is required.'
  if (!form.lastName.trim()) errors.lastName = 'Last name is required.'
  if (!form.email.trim()) errors.email = 'Email is required.'
  if (!form.password) errors.password = 'Password is required.'
  if (!errors.email && !/^\S+@\S+\.\S+$/.test(form.email.trim())) {
    errors.email = 'Enter a valid email address.'
  }
  if (!errors.password && form.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
  }
  if (!errors.password && form.password.length > MAX_PASSWORD_LENGTH) {
    errors.password = `Password must be at most ${MAX_PASSWORD_LENGTH} characters.`
  }

  const message =
    Object.keys(errors).length === 4
      ? 'All fields are required.'
      : errors.email ??
        errors.password ??
        errors.firstName ??
        errors.lastName ??
        null

  return { errors, message }
}

export function RegisterPage() {
  const { register, status, user } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState<RegistrationForm>({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  })
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const error = formError || Object.values(fieldErrors).find(Boolean) || ''

  useEffect(() => {
    if (status !== 'authenticated') return
    navigate(getDashboardPath(user?.role), { replace: true })
  }, [status, user, navigate])

  function updateField(field: keyof RegistrationForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    const validation = validateRegistration(form)
    setFieldErrors(validation.errors)
    setFormError('')
    if (validation.message) {
      setFormError(validation.message)
      return
    }

    setIsSubmitting(true)
    try {
      await register({
        email: form.email.trim(),
        password: form.password,
        first_name: form.firstName.trim(),
        last_name: form.lastName.trim(),
      })
      navigate('/login', { replace: true, state: { registered: true } })
    } catch (caught) {
      setFieldErrors({})
      setFormError(
        isApiError(caught)
          ? caught.message
          : 'Unable to create your account. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <PageHeading
        title="Create account"
        description="Register with a student account. Teacher and admin accounts are provided by administrators."
      />
      <Card className="p-6 sm:p-8">
        <form className="space-y-5" onSubmit={handleSubmit} noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="firstName" className="ui-label">First name</label>
              <input
                id="firstName"
                name="firstName"
                autoComplete="given-name"
                className="ui-input"
                value={form.firstName}
                onChange={(event) => updateField('firstName', event.target.value)}
                aria-invalid={Boolean(fieldErrors.firstName)}
                aria-describedby={error ? 'register-error' : undefined}
                disabled={isSubmitting}
              />
            </div>
            <div>
              <label htmlFor="lastName" className="ui-label">Last name</label>
              <input
                id="lastName"
                name="lastName"
                autoComplete="family-name"
                className="ui-input"
                value={form.lastName}
                onChange={(event) => updateField('lastName', event.target.value)}
                aria-invalid={Boolean(fieldErrors.lastName)}
                aria-describedby={error ? 'register-error' : undefined}
                disabled={isSubmitting}
              />
            </div>
          </div>
          <div>
            <label htmlFor="reg-email" className="ui-label">Email</label>
            <input
              id="reg-email"
              name="email"
              type="email"
              autoComplete="email"
              className="ui-input"
              value={form.email}
              onChange={(event) => updateField('email', event.target.value)}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={error ? 'register-error' : undefined}
              disabled={isSubmitting}
            />
          </div>
          <div>
            <label htmlFor="reg-password" className="ui-label">Password</label>
            <PasswordField
              id="reg-password"
              name="password"
              autoComplete="new-password"
              value={form.password}
              onChange={(event) => updateField('password', event.target.value)}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={`register-password-hint${error ? ' register-error' : ''}`}
              disabled={isSubmitting}
            />
            <p id="register-password-hint" className="ui-hint">
              Use {MIN_PASSWORD_LENGTH} to {MAX_PASSWORD_LENGTH} characters.
            </p>
          </div>
          {error ? (
            <p id="register-error" className="ui-error-banner" role="alert">
              {error}
            </p>
          ) : null}
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Creating account...' : 'Create account'}
          </Button>
        </form>
        <p className="mt-6 border-t border-border pt-5 text-sm text-muted-strong">
          Already have an account?{' '}
          <Link to="/login" className="ui-link">
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  )
}
