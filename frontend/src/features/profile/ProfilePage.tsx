import { useState, type FormEvent } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'

import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorState } from '@/components/ui/ErrorState'
import { LoadingState } from '@/components/ui/LoadingState'
import { PageHeading } from '@/components/ui/PageHeading'
import { PasswordField } from '@/components/ui/PasswordField'
import {
  changePassword,
  getCurrentUser,
  updateProfile,
} from '@/features/auth/authApi'
import { useAuth } from '@/features/auth/session'
import {
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  toAuthUser,
  type AuthUser,
} from '@/features/auth/types'
import { isApiError } from '@/lib/api/error'

const profileQueryKey = ['auth', 'profile'] as const

function errorMessage(caught: unknown, fallback: string) {
  return isApiError(caught) ? caught.message : fallback
}

export function ProfilePage() {
  const { user, updateUser, clearSession } = useAuth()
  const queryClient = useQueryClient()
  const {
    data: profile,
    isPending,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: profileQueryKey,
    queryFn: async () => toAuthUser(await getCurrentUser()),
  })
  const [edits, setEdits] = useState<{
    firstName?: string
    lastName?: string
  }>({})
  const [profileError, setProfileError] = useState('')
  const [profileSuccess, setProfileSuccess] = useState('')
  const [isSavingProfile, setIsSavingProfile] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordChanged, setPasswordChanged] = useState(false)
  const [isSavingPassword, setIsSavingPassword] = useState(false)

  const firstName = edits.firstName ?? profile?.firstName ?? user?.firstName ?? ''
  const lastName = edits.lastName ?? profile?.lastName ?? user?.lastName ?? ''
  const email = profile?.email ?? user?.email ?? ''

  async function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setProfileSuccess('')

    if (!firstName.trim() || !lastName.trim()) {
      setProfileError('First name and last name are required.')
      return
    }

    setProfileError('')
    setIsSavingProfile(true)
    try {
      const response = await updateProfile({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
      })
      const updated: AuthUser = toAuthUser(response)
      queryClient.setQueryData(profileQueryKey, updated)
      updateUser(updated)
      setEdits({})
      setProfileSuccess('Profile updated.')
    } catch (caught) {
      setProfileError(errorMessage(caught, 'Unable to update your profile.'))
    } finally {
      setIsSavingProfile(false)
    }
  }

  async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!currentPassword) {
      setPasswordError('Current password is required.')
      return
    }
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      setPasswordError(`New password must be at least ${MIN_PASSWORD_LENGTH} characters.`)
      return
    }
    if (newPassword.length > MAX_PASSWORD_LENGTH) {
      setPasswordError(`New password must be at most ${MAX_PASSWORD_LENGTH} characters.`)
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match.')
      return
    }

    setPasswordError('')
    setIsSavingPassword(true)
    try {
      await changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPasswordChanged(true)
      clearSession()
    } catch (caught) {
      setPasswordError(errorMessage(caught, 'Unable to change your password.'))
    } finally {
      setIsSavingPassword(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeading
        title="Profile"
        description="View your account information and update your details."
      />

      {passwordChanged ? (
        <Card className="max-w-2xl">
          <h2 className="ui-section-title">Password changed</h2>
          <p role="status" className="ui-success-banner mt-4">
            Password changed. Sign in again with your new password.
          </p>
        </Card>
      ) : null}

      {!passwordChanged && isPending ? <LoadingState label="Loading profile" /> : null}

      {!passwordChanged && isError ? (
        <ErrorState
          title="Unable to load your profile"
          message={errorMessage(error, 'Unable to load your profile.')}
          action={<Button onClick={() => void refetch()}>Retry</Button>}
        />
      ) : null}

      {!passwordChanged && !isPending && !isError ? (
        <>
          <Card className="max-w-2xl">
            <h2 className="ui-section-title">Account details</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-strong">
                  Role
                </dt>
                <dd className="mt-1 text-sm capitalize text-ink">{profile?.role ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-strong">
                  Status
                </dt>
                <dd className="mt-1">
                  <span
                    className={
                      profile?.isActive ? 'ui-badge-success' : 'ui-badge'
                    }
                  >
                    {profile?.isActive ? 'Active' : 'Inactive'}
                  </span>
                </dd>
              </div>
            </dl>

            <form className="mt-6 space-y-4" onSubmit={handleProfileSubmit} noValidate>
              <div>
                <label htmlFor="profile-first-name" className="ui-label">
                  First name
                </label>
                <input
                  id="profile-first-name"
                  className="ui-input"
                  value={firstName}
                  onChange={(event) =>
                    setEdits((current) => ({ ...current, firstName: event.target.value }))
                  }
                  aria-invalid={Boolean(profileError)}
                  aria-describedby={`profile-name-hint${profileError ? ' profile-error' : ''}`}
                  disabled={isSavingProfile}
                />
              </div>
              <div>
                <label htmlFor="profile-last-name" className="ui-label">
                  Last name
                </label>
                <input
                  id="profile-last-name"
                  className="ui-input"
                  value={lastName}
                  onChange={(event) =>
                    setEdits((current) => ({ ...current, lastName: event.target.value }))
                  }
                  aria-invalid={Boolean(profileError)}
                  aria-describedby={`profile-name-hint${profileError ? ' profile-error' : ''}`}
                  disabled={isSavingProfile}
                />
                <p id="profile-name-hint" className="ui-hint">
                  Your name appears on your course activity and certificates.
                </p>
              </div>
              <div>
                <label htmlFor="profile-email" className="ui-label">
                  Email
                </label>
                <input
                  id="profile-email"
                  type="email"
                  className="ui-input bg-canvas"
                  value={email}
                  readOnly
                  aria-describedby="profile-email-hint"
                />
                <p id="profile-email-hint" className="ui-hint">
                  Your email address cannot be changed here.
                </p>
              </div>
              {profileError ? (
                <p id="profile-error" role="alert" className="ui-error-text">
                  {profileError}
                </p>
              ) : null}
              {profileSuccess ? (
                <p role="status" className="ui-success-banner">
                  {profileSuccess}
                </p>
              ) : null}
              <Button type="submit" disabled={isSavingProfile}>
                {isSavingProfile ? 'Saving...' : 'Save profile'}
              </Button>
            </form>
          </Card>

          <Card className="max-w-2xl">
            <h2 className="ui-section-title">Change password</h2>
            <form className="mt-4 space-y-4" onSubmit={handlePasswordSubmit} noValidate>
              <div>
                <label htmlFor="current-password" className="ui-label">
                  Current password
                </label>
                <PasswordField
                  id="current-password"
                  label="Current password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  disabled={isSavingPassword}
                  aria-invalid={Boolean(passwordError)}
                  aria-describedby={passwordError ? 'password-error' : undefined}
                />
              </div>
              <div>
                <label htmlFor="new-password" className="ui-label">
                  New password
                </label>
                <PasswordField
                  id="new-password"
                  label="New password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  disabled={isSavingPassword}
                  aria-invalid={Boolean(passwordError)}
                  aria-describedby={`new-password-hint${passwordError ? ' password-error' : ''}`}
                />
                <p id="new-password-hint" className="ui-hint">
                  Use at least {MIN_PASSWORD_LENGTH} characters.
                </p>
              </div>
              <div>
                <label htmlFor="confirm-password" className="ui-label">
                  Confirm password
                </label>
                <PasswordField
                  id="confirm-password"
                  label="Confirm password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  disabled={isSavingPassword}
                  aria-invalid={Boolean(passwordError)}
                  aria-describedby={`confirm-password-hint${passwordError ? ' password-error' : ''}`}
                />
                <p id="confirm-password-hint" className="ui-hint">
                  Enter the same new password again.
                </p>
              </div>
              {passwordError ? (
                <p id="password-error" role="alert" className="ui-error-text">
                  {passwordError}
                </p>
              ) : null}
              <Button type="submit" disabled={isSavingPassword}>
                {isSavingPassword ? 'Changing...' : 'Change password'}
              </Button>
            </form>
          </Card>
        </>
      ) : null}
    </div>
  )
}
