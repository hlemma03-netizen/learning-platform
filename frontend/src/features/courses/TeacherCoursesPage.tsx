import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeading } from '@/components/ui/PageHeading'

export function TeacherCoursesPage() {
  return (
    <div>
      <PageHeading title="My Courses" description="Manage your teaching courses." />
      <EmptyState title="No courses yet" message="Course management features will be connected in a later phase." />
    </div>
  )
}
