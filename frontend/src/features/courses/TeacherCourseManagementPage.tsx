import { useParams } from 'react-router'

import { Card } from '@/components/ui/Card'
import { PageHeading } from '@/components/ui/PageHeading'

export function TeacherCourseManagementPage() {
  const { courseId } = useParams()
  return (
    <div>
      <PageHeading title="Course Management" description="Course management placeholder." />
      <Card>
        <p className="text-sm text-muted-strong">Managing course <span className="font-mono text-ink">{courseId}</span>.</p>
        <p className="mt-2 text-sm text-muted-strong">Editing, publishing, and lesson management workflows will be added later.</p>
      </Card>
    </div>
  )
}
