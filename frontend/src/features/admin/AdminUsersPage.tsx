import { useMemo, useState } from 'react'

import { ActionLink, Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { LoadingCards } from '@/components/ui/LoadingCards'
import { PageHeading } from '@/components/ui/PageHeading'
import { USER_ROLES } from '@/features/auth/types'
import {
  adminBadgeClasses,
  adminErrorMessage,
  shortAdminId,
} from '@/features/admin/adminUtils'
import { useAdminUsers } from '@/features/admin/hooks'
import type { AdminRoleFilter, AdminStatusFilter } from '@/features/admin/types'

const pageSize = 8

export function AdminUsersPage() {
  const users = useAdminUsers()
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<AdminRoleFilter>('all')
  const [statusFilter, setStatusFilter] = useState<AdminStatusFilter>('all')
  const [page, setPage] = useState(1)

  const allUsers = useMemo(() => users.data ?? [], [users.data])

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase()
    return allUsers.filter((user) => {
      const matchesTerm =
        !term ||
        `${user.firstName} ${user.lastName} ${user.email} ${user.id}`
          .toLowerCase()
          .includes(term)
      const matchesRole = roleFilter === 'all' || user.role === roleFilter
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' ? user.isActive : !user.isActive)
      return matchesTerm && matchesRole && matchesStatus
    })
  }, [allUsers, roleFilter, search, statusFilter])

  const pageCount = Math.max(1, Math.ceil(filteredUsers.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visibleUsers = filteredUsers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  )

  return (
    <div className="space-y-6">
      <PageHeading
        title="User Management"
        description="Review accounts and change supported access settings."
      />

      <Card>
        <div className="ui-filter-grid">
          <div>
            <label htmlFor="admin-user-search" className="ui-label">
              Search users
            </label>
            <input
              id="admin-user-search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(1)
              }}
              placeholder="Name, email, or ID"
              className="ui-input"
            />
          </div>
          <div>
            <label htmlFor="admin-user-role" className="ui-label">
              Role
            </label>
            <select
              id="admin-user-role"
              value={roleFilter}
              onChange={(event) => {
                setRoleFilter(event.target.value as AdminRoleFilter)
                setPage(1)
              }}
              className="ui-input"
            >
              <option value="all">All roles</option>
              {USER_ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="admin-user-status" className="ui-label">
              Status
            </label>
            <select
              id="admin-user-status"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value as AdminStatusFilter)
                setPage(1)
              }}
              className="ui-input"
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
      </Card>

      {users.isPending ? <LoadingCards label="Loading users" /> : null}

      {users.isError ? (
        <ErrorState
          title="Unable to load users"
          message={adminErrorMessage(users.error, 'Please try again.')}
          action={<Button onClick={() => void users.refetch()}>Retry</Button>}
        />
      ) : null}

      {!users.isPending && !users.isError && allUsers.length === 0 ? (
        <EmptyState title="No users found" message="There are no accounts to review yet." />
      ) : null}

      {!users.isPending && !users.isError && allUsers.length > 0 && filteredUsers.length === 0 ? (
        <EmptyState
          title="No matching users"
          message="Adjust the search or filters to find an account."
        />
      ) : null}

      {visibleUsers.length > 0 ? (
        <Card>
          <div
            className="ui-table-scroll"
            role="region"
            aria-label="User accounts"
            tabIndex={0}
          >
            <table className="ui-table">
              <caption className="sr-only">User accounts</caption>
              <thead>
                <tr>
                  <th scope="col" className="ui-table-th">User</th>
                  <th scope="col" className="ui-table-th">Role</th>
                  <th scope="col" className="ui-table-th">Status</th>
                  <th scope="col" className="ui-table-th"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {visibleUsers.map((user) => (
                  <tr key={user.id}>
                    <td className="ui-table-td">
                      <p className="font-medium text-ink">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="mt-1 text-xs text-muted-strong">{user.email}</p>
                      <p
                        className="mt-1 font-mono text-xs text-muted-strong"
                        title={user.id}
                      >
                        ID {shortAdminId(user.id)}
                      </p>
                    </td>
                    <td className="ui-table-td capitalize">{user.role}</td>
                    <td className="ui-table-td">
                      <span className={adminBadgeClasses(user.isActive ? 'success' : 'neutral')}>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="ui-table-td text-right">
                      <ActionLink
                        variant="ghost"
                        to={`/app/admin/users/${user.id}`}
                        className="whitespace-nowrap"
                      >
                        View details
                      </ActionLink>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-strong">
              Showing {(currentPage - 1) * pageSize + 1}–{' '}
              {Math.min(currentPage * pageSize, filteredUsers.length)} of{' '}
              {filteredUsers.length}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                onClick={() => setPage(currentPage - 1)}
                disabled={currentPage === 1}
              >
                Previous page
              </Button>
              <Button
                variant="secondary"
                onClick={() => setPage(currentPage + 1)}
                disabled={currentPage === pageCount}
              >
                Next page
              </Button>
            </div>
          </div>
          <p className="mt-2 text-xs text-muted-strong">Page {currentPage} of {pageCount}</p>
        </Card>
      ) : null}
    </div>
  )
}
