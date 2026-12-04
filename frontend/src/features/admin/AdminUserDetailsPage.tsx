import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useParams } from 'react-router'
import { z } from 'zod'

import { ActionLink, Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { LoadingCards } from '@/components/ui/LoadingCards'
import { PageHeading } from '@/components/ui/PageHeading'
import { ConfirmDialog } from '@/features/teacher/components/ConfirmDialog'
import { useAuth } from '@/features/auth/session'
import { USER_ROLES } from '@/features/auth/types'
import {
  adminBadgeClasses,
  adminErrorMessage,
} from '@/features/admin/adminUtils'
import { useAdminUsers, useUpdateAdminUserRole, useUpdateAdminUserStatus } from '@/features/admin/hooks'
import type { AdminUser } from '@/features/admin/types'

const roleSchema = z.object({
  role: z.enum(USER_ROLES),
})

type RoleFormValues = z.infer<typeof roleSchema>

export function AdminUserDetailsPage() {
  const { userId = '' } = useParams()
  const { user: currentUser } = useAuth()
  const users = useAdminUsers()
  const updateRole = useUpdateAdminUserRole()
  const updateStatus = useUpdateAdminUserStatus()
  const [feedback, setFeedback] = useState('')
  const [pageError, setPageError] = useState('')
  const [deactivateTarget, setDeactivateTarget] = useState<AdminUser | null>(null)

  const foundUser = users.data?.find((user) => user.id === userId)
  const isSelf = Boolean(foundUser && currentUser?.id === foundUser.id)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RoleFormValues>({
    resolver: zodResolver(roleSchema),
    defaultValues: { role: foundUser?.role ?? 'student' },
  })

  useEffect(() => {
    if (foundUser) reset({ role: foundUser.role })
  }, [foundUser, reset])

  async function handleRoleSubmit(values: RoleFormValues) {
    if (!foundUser || isSelf) return
    setFeedback('')
    setPageError('')
    try {
      await updateRole.mutateAsync({ userId: foundUser.id, role: values.role })
      setFeedback('Role updated.')
    } catch (error) {
      setPageError(adminErrorMessage(error, 'Unable to update this role.'))
    }
  }

  async function handleStatusChange(user: AdminUser, isActive: boolean) {
    setFeedback('')
    setPageError('')
    try {
      await updateStatus.mutateAsync({ userId: user.id, isActive })
      setDeactivateTarget(null)
      setFeedback(isActive ? 'User activated.' : 'User deactivated.')
    } catch (error) {
      setDeactivateTarget(null)
      setPageError(adminErrorMessage(error, 'Unable to update this account.'))
    }
  }

  return (
    <div className="space-y-6">
      <PageHeading
        title="User Details"
        description="Account details."
        actions={
          <ActionLink variant="secondary" to="/app/admin/users">
            Back to users
          </ActionLink>
        }
      />

      {users.isPending ? <LoadingCards label="Loading user details" /> : null}

      {users.isError ? (
        <ErrorState
          title="Unable to load user details"
          message={adminErrorMessage(users.error, 'Please try again.')}
          action={<Button onClick={() => void users.refetch()}>Retry</Button>}
        />
      ) : null}

      {!users.isPending && !users.isError && !foundUser ? (
        <EmptyState
          title="User not found"
          message="We couldn't find this account."
          action={
            <ActionLink variant="secondary" to="/app/admin/users">
              Return to user management
            </ActionLink>
          }
        />
      ) : null}

      {foundUser ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <h2 className="ui-section-title">Profile</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2 text-sm">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-strong">
                  Name
                </dt>
                <dd className="mt-1 font-medium text-ink">
                  {foundUser.firstName} {foundUser.lastName}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-strong">
                  Email
                </dt>
                <dd className="mt-1 break-all text-ink">{foundUser.email}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-strong">
                  User ID
                </dt>
                <dd className="mt-1 break-all font-mono text-xs text-ink">
                  {foundUser.id}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-strong">
                  Role
                </dt>
                <dd className="mt-1 capitalize text-ink">{foundUser.role}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-strong">
                  Status
                </dt>
                <dd className="mt-1">
                  <span className={adminBadgeClasses(foundUser.isActive ? 'success' : 'neutral')}>
                    {foundUser.isActive ? 'Active' : 'Inactive'}
                  </span>
                </dd>
              </div>
            </dl>
          </Card>

          <div className="space-y-6">
            {feedback ? (
              <p role="status" className="ui-success-banner">
                {feedback}
              </p>
            ) : null}
            {pageError ? <ErrorState message={pageError} /> : null}

            <Card>
              <h2 className="ui-section-title">Change role</h2>
              <form className="mt-4 space-y-4" noValidate onSubmit={handleSubmit(handleRoleSubmit)}>
                <div>
                  <label htmlFor="admin-role" className="ui-label">
                    Role
                  </label>
                  <select
                    id="admin-role"
                    {...register('role')}
                    disabled={isSelf || updateRole.isPending}
                    className="ui-input disabled:opacity-60"
                  >
                    {USER_ROLES.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                  {errors.role ? (
                    <p role="alert" className="ui-error-text mt-1">
                      {errors.role.message}
                    </p>
                  ) : null}
                </div>
                <Button type="submit" disabled={isSelf || updateRole.isPending}>
                  {updateRole.isPending ? 'Saving...' : 'Save role'}
                </Button>
                {isSelf ? (
                  <p className="ui-hint">
                    You cannot change your own admin role.
                  </p>
                ) : null}
              </form>
            </Card>

            <Card>
              <h2 className="ui-section-title">Account status</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-strong">
                {foundUser.isActive
                  ? 'Deactivate this account or leave it active.'
                  : 'Reactivate this account to restore access.'}
              </p>
              <div className="mt-4">
                {foundUser.isActive ? (
                  <Button
                    variant="danger"
                    onClick={() => setDeactivateTarget(foundUser)}
                    disabled={isSelf || updateStatus.isPending}
                  >
                    Deactivate user
                  </Button>
                ) : (
                  <Button
                    onClick={() => void handleStatusChange(foundUser, true)}
                    disabled={updateStatus.isPending}
                  >
                    {updateStatus.isPending ? 'Working...' : 'Activate user'}
                  </Button>
                )}
                {isSelf ? (
                  <p className="ui-hint mt-2">
                    You cannot deactivate your own account.
                  </p>
                ) : null}
              </div>
            </Card>
          </div>
        </div>
      ) : null}

      {deactivateTarget ? (
        <ConfirmDialog
          title="Deactivate user"
          message={`Deactivate ${deactivateTarget.email}? This prevents the account from signing in.`}
          confirmLabel="Deactivate"
          busy={updateStatus.isPending}
          onConfirm={() => void handleStatusChange(deactivateTarget, false)}
          onCancel={() => setDeactivateTarget(null)}
        />
      ) : null}
    </div>
  )
}
