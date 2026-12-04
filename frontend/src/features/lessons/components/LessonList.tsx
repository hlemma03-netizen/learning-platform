import { Link } from 'react-router'

import type { Lesson } from '@/features/lessons/types'

interface LessonListProps {
  lessons: Lesson[]
  courseId: string
  activeLessonId?: string
  title?: string
  emptyMessage?: string
}

export function LessonList({
  lessons,
  courseId,
  activeLessonId,
  title = 'Curriculum',
  emptyMessage = 'No lessons available.',
}: LessonListProps) {
  const sortedLessons = [...lessons].sort((a, b) => a.order - b.order)

  return (
    <nav aria-label={title} className="ui-surface p-4">
      <h2 className="text-sm font-semibold text-ink">{title}</h2>
      {sortedLessons.length === 0 ? (
        <p className="mt-3 text-sm text-muted-strong">{emptyMessage}</p>
      ) : (
        <ul className="mt-3 space-y-1">
          {sortedLessons.map((lesson) => {
            const isActive = lesson.id === activeLessonId

            return (
              <li key={lesson.id}>
                <Link
                  to={`/app/student/courses/${courseId}/lessons/${lesson.id}`}
                  aria-current={isActive ? 'page' : undefined}
                  className={`block rounded-lg border px-3 py-2 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                    isActive
                      ? 'border-nav-active-border bg-primary-soft text-nav-active-text'
                      : 'border-transparent bg-transparent text-ink hover:bg-nav-hover'
                  }`}
                >
                  <span className="ui-badge">Lesson {lesson.order}</span>
                  <span className={`mt-1 block text-sm ${isActive ? 'text-nav-active-text' : 'text-ink'}`}>
                    {lesson.title}
                  </span>
                  {lesson.description ? (
                    <span className="ui-hint block text-xs text-muted-strong">
                      {lesson.description}
                    </span>
                  ) : null}
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </nav>
  )
}
