import { ActionLink, Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { LoadingCards } from '@/components/ui/LoadingCards'
import { PageHeading } from '@/components/ui/PageHeading'
import { adminErrorMessage } from '@/features/admin/adminUtils'
import { useAdminStats } from '@/features/admin/hooks'

export function AdminDashboardPage() {
  const stats = useAdminStats()

  const metrics = stats.data
    ? [
        { label: 'Total users', value: stats.data.totalUsers },
        { label: 'Students', value: stats.data.totalStudents },
        { label: 'Teachers', value: stats.data.totalTeachers },
        { label: 'Admins', value: stats.data.totalAdmins },
        { label: 'Active users', value: stats.data.activeUsers },
        { label: 'Total courses', value: stats.data.totalCourses },
        { label: 'Published courses', value: stats.data.publishedCourses },
        { label: 'Enrollments', value: stats.data.totalEnrollments },
        { label: 'Assignments', value: stats.data.totalAssignments },
        { label: 'Submissions', value: stats.data.totalSubmissions },
        { label: 'Quizzes', value: stats.data.totalQuizzes },
        { label: 'Quiz attempts', value: stats.data.totalQuizAttempts },
      ]
    : []

  return (
    <div className="space-y-6">
      <PageHeading
        title="Admin Dashboard"
        description="Platform overview at a glance."
        actions={
          <ActionLink variant="secondary" to="/app/admin/users">
            Manage users
          </ActionLink>
        }
      />

      {stats.isPending ? <LoadingCards label="Loading admin dashboard" /> : null}

      {stats.isError ? (
        <ErrorState
          title="Unable to load platform statistics"
          message={adminErrorMessage(stats.error, 'Please try again.')}
          action={<Button onClick={() => void stats.refetch()}>Retry</Button>}
        />
      ) : null}

      {!stats.isPending && !stats.isError && !stats.data ? (
        <EmptyState
          title="No platform statistics available"
          message="Statistics are not available yet."
        />
      ) : null}

      {metrics.length > 0 ? (
        <div className="ui-card-grid">
          {metrics.map((metric) => (
            <div key={metric.label} className="ui-metric">
              <p className="ui-metric-label">{metric.label}</p>
              <p className="ui-metric-value">{metric.value}</p>
            </div>
          ))}
        </div>
      ) : null}

      <Card>
        <h2 className="ui-section-title">Administrative actions</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          <ActionLink variant="ghost" to="/app/admin/users">
            User management
          </ActionLink>
          <ActionLink variant="ghost" to="/app/admin/courses">
            Course management
          </ActionLink>
          <ActionLink variant="ghost" to="/app/admin/activity">
            Submission and quiz activity
          </ActionLink>
        </div>
      </Card>
    </div>
  )
}
