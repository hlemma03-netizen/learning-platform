import { useMemo, useState } from 'react'

import { ActionLink, Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { LoadingCards } from '@/components/ui/LoadingCards'
import { PageHeading } from '@/components/ui/PageHeading'
import { ConfirmDialog } from '@/features/teacher/components/ConfirmDialog'
import {
  adminBadgeClasses,
  adminErrorMessage,
  shortAdminId,
} from '@/features/admin/adminUtils'
import { useAdminCourses, useUpdateAdminCoursePublish } from '@/features/admin/hooks'
import type { AdminCourse, AdminCourseStatusFilter } from '@/features/admin/types'

const pageSize = 8

export function AdminCoursesPage() {
  const courses = useAdminCourses()
  const updatePublish = useUpdateAdminCoursePublish()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<AdminCourseStatusFilter>('all')
  const [page, setPage] = useState(1)
  const [feedback, setFeedback] = useState('')
  const [pageError, setPageError] = useState('')
  const [unpublishTarget, setUnpublishTarget] = useState<AdminCourse | null>(null)

  const allCourses = useMemo(() => courses.data ?? [], [courses.data])

  const filteredCourses = useMemo(() => {
    const term = search.trim().toLowerCase()
    return allCourses.filter((course) => {
      const matchesTerm =
        !term ||
        `${course.title} ${course.description ?? ''} ${course.teacherId}`
          .toLowerCase()
          .includes(term)
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'published' ? course.isPublished : !course.isPublished)
      return matchesTerm && matchesStatus
    })
  }, [allCourses, search, statusFilter])

  const pageCount = Math.max(1, Math.ceil(filteredCourses.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visibleCourses = filteredCourses.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  )

  async function handlePublishChange(course: AdminCourse, isPublished: boolean) {
    if (updatePublish.isPending) return
    setFeedback('')
    setPageError('')
    try {
      await updatePublish.mutateAsync({ courseId: course.id, isPublished })
      setUnpublishTarget(null)
      setFeedback(isPublished ? 'Course published.' : 'Course unpublished.')
    } catch (error) {
      setUnpublishTarget(null)
      setPageError(adminErrorMessage(error, 'Unable to update course publication.'))
    }
  }

  return (
    <div className="space-y-6">
      <PageHeading
        title="Course Management"
        description="Review platform courses and control their published state."
      />

      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="admin-course-search" className="ui-label">
              Search courses
            </label>
            <input
              id="admin-course-search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(1)
              }}
              placeholder="Title, description, or teacher ID"
              className="ui-input"
            />
          </div>
          <div>
            <label htmlFor="admin-course-status" className="ui-label">
              Status
            </label>
            <select
              id="admin-course-status"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value as AdminCourseStatusFilter)
                setPage(1)
              }}
              className="ui-input"
            >
              <option value="all">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>
      </Card>

      {feedback ? (
        <p role="status" className="ui-success-banner">
          {feedback}
        </p>
      ) : null}
      {pageError ? <ErrorState message={pageError} /> : null}

      {courses.isPending ? <LoadingCards label="Loading courses" /> : null}

      {courses.isError ? (
        <ErrorState
          title="Unable to load courses"
          message={adminErrorMessage(courses.error, 'Please try again.')}
          action={<Button onClick={() => void courses.refetch()}>Retry</Button>}
        />
      ) : null}

      {!courses.isPending && !courses.isError && allCourses.length === 0 ? (
        <EmptyState title="No courses found" message="There are no courses to review yet." />
      ) : null}

      {!courses.isPending && !courses.isError && allCourses.length > 0 && filteredCourses.length === 0 ? (
        <EmptyState
          title="No matching courses"
          message="Adjust the search or status filter to find a course."
        />
      ) : null}

      {visibleCourses.length > 0 ? (
        <Card>
          <div
            className="ui-table-scroll"
            role="region"
            aria-label="Course management"
            tabIndex={0}
          >
            <table className="ui-table">
              <caption className="sr-only">Platform courses</caption>
              <thead>
                <tr>
                  <th scope="col" className="ui-table-th">Course</th>
                  <th scope="col" className="ui-table-th">Teacher ID</th>
                  <th scope="col" className="ui-table-th">Status</th>
                  <th scope="col" className="ui-table-th"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {visibleCourses.map((course) => (
                  <tr key={course.id}>
                    <td className="ui-table-td">
                      <p className="font-medium text-ink">{course.title}</p>
                      <p className="mt-1 text-xs text-muted-strong">
                        {course.description || 'No description'}
                      </p>
                      <p
                        className="mt-1 font-mono text-xs text-muted-strong"
                        title={course.id}
                      >
                        ID {shortAdminId(course.id)}
                      </p>
                    </td>
                    <td className="ui-table-td">
                      <span
                        className="font-mono text-xs text-muted-strong"
                        title={course.teacherId}
                      >
                        {shortAdminId(course.teacherId)}
                      </span>
                    </td>
                    <td className="ui-table-td">
                      <span className={adminBadgeClasses(course.isPublished ? 'success' : 'neutral')}>
                        {course.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="ui-table-td">
                      <div className="flex flex-wrap justify-end gap-2">
                        <ActionLink
                          variant="ghost"
                          to={`/app/admin/courses/${course.id}`}
                          className="whitespace-nowrap"
                        >
                          Details
                        </ActionLink>
                        <Button
                          variant={course.isPublished ? 'danger' : 'primary'}
                          onClick={() =>
                            course.isPublished
                              ? setUnpublishTarget(course)
                              : void handlePublishChange(course, true)
                          }
                          disabled={updatePublish.isPending}
                        >
                          {course.isPublished ? 'Unpublish' : 'Publish'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-strong">
              Showing {(currentPage - 1) * pageSize + 1}–{' '}
              {Math.min(currentPage * pageSize, filteredCourses.length)} of{' '}
              {filteredCourses.length}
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

      {unpublishTarget ? (
        <ConfirmDialog
          title="Unpublish course"
          message={`Unpublish "${unpublishTarget.title}"? Students will no longer see it in the catalog.`}
          confirmLabel="Unpublish"
          busy={updatePublish.isPending}
          onConfirm={() => void handlePublishChange(unpublishTarget, false)}
          onCancel={() => setUnpublishTarget(null)}
        />
      ) : null}
    </div>
  )
}
