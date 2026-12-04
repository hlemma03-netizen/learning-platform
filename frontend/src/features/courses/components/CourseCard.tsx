import type { ReactNode } from 'react'

import { ActionLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { getCourseMeta } from '@/features/courses/englishCourseMeta'
import type { Course } from '@/features/courses/types'

interface CourseCardProps {
  course: Course
  to?: string
  footer?: ReactNode
}

export function CourseCard({ course, to, footer }: CourseCardProps) {
  const meta = getCourseMeta(course)
  const destination = to ?? `/app/student/courses/${course.id}`

  return (
    <Card className="flex h-full flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <span className="ui-badge-info">{meta.category}</span>
        <span className="ui-badge">{meta.level}</span>
        {meta.duration ? <span className="ui-badge">{meta.duration}</span> : null}
        <span className={course.isEnrolled ? 'ui-badge-strong' : 'ui-badge'}>
          {course.isEnrolled ? 'Enrolled' : 'Not enrolled'}
        </span>
        <span className="ui-badge">{course.isPublished ? 'Published' : 'Draft'}</span>
      </div>
      <div className="flex flex-1 flex-col">
        <h3 className="text-lg font-semibold tracking-tight text-ink">{course.title}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-strong">
          {meta.summary}
        </p>
      </div>
      <ActionLink to={destination} className="w-fit">
        {course.isEnrolled ? 'Continue learning' : 'View course'}
      </ActionLink>
      {footer ? <div className="border-t border-border pt-4">{footer}</div> : null}
    </Card>
  )
}
