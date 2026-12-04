import { useMemo, useState } from 'react'

import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { LoadingCards } from '@/components/ui/LoadingCards'
import { PageHeading } from '@/components/ui/PageHeading'
import { CourseCard } from '@/features/courses/components/CourseCard'
import {
  CEFR_LEVELS,
  ENGLISH_CATEGORIES,
  getCourseMeta,
} from '@/features/courses/englishCourseMeta'
import { useCourses } from '@/features/courses/hooks'
import { isApiError } from '@/lib/api/error'

type EnrollmentFilter = 'all' | 'enrolled' | 'available'
type CourseSort = 'default' | 'title-asc' | 'title-desc'

export function CourseCatalogPage() {
  const { data: courses = [], isPending, isError, error, refetch } = useCourses()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [level, setLevel] = useState('all')
  const [enrollmentFilter, setEnrollmentFilter] = useState<EnrollmentFilter>('all')
  const [sort, setSort] = useState<CourseSort>('default')

  const courseMetadata = useMemo(
    () => new Map(courses.map((course) => [course.id, getCourseMeta(course)])),
    [courses],
  )

  const visibleCourses = useMemo(() => {
    const query = search.trim().toLowerCase()
    let result = courses.filter((course) => {
      const meta = courseMetadata.get(course.id)

      if (enrollmentFilter === 'enrolled' && !course.isEnrolled) return false
      if (enrollmentFilter === 'available' && course.isEnrolled) return false
      if (category !== 'all' && meta?.category !== category) return false
      if (level !== 'all' && meta?.level !== level) return false
      if (!query) return true

      return `${course.title} ${course.description ?? ''} ${meta?.summary ?? ''} ${meta?.category ?? ''} ${meta?.level ?? ''}`
        .toLowerCase()
        .includes(query)
    })

    if (sort === 'title-asc') {
      result = [...result].sort((a, b) => a.title.localeCompare(b.title))
    }
    if (sort === 'title-desc') {
      result = [...result].sort((a, b) => b.title.localeCompare(a.title))
    }
    return result
  }, [category, courseMetadata, courses, enrollmentFilter, level, search, sort])

  const hasActiveFilters =
    search.trim().length > 0 ||
    category !== 'all' ||
    level !== 'all' ||
    enrollmentFilter !== 'all' ||
    sort !== 'default'

  function clearFilters() {
    setSearch('')
    setCategory('all')
    setLevel('all')
    setEnrollmentFilter('all')
    setSort('default')
  }

  return (
    <div className="space-y-6">
      <PageHeading
        title="Course Catalog"
        description="Discover English courses by topic, level, and study time."
      />

      {isPending ? <LoadingCards label="Loading courses" /> : null}

      {isError ? (
        <ErrorState
          title="Unable to load courses"
          message={isApiError(error) ? error.message : 'Please try again.'}
          action={<Button onClick={() => void refetch()}>Retry</Button>}
        />
      ) : null}

      {!isPending && !isError ? (
        <div className="space-y-6">
          <div
            role="search"
            aria-label="Filter courses"
            className="ui-surface ui-filter-grid items-end p-4"
          >
            <div>
              <label htmlFor="course-search" className="ui-label">
                Search courses
              </label>
              <input
                id="course-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search topics, levels, or titles"
                className="ui-input"
              />
            </div>
            <div>
              <label htmlFor="category-filter" className="ui-label">
                Category
              </label>
              <select
                id="category-filter"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="ui-input"
              >
                <option value="all">All categories</option>
                {ENGLISH_CATEGORIES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
                <option value="General English">General English</option>
              </select>
            </div>
            <div>
              <label htmlFor="level-filter" className="ui-label">
                Level
              </label>
              <select
                id="level-filter"
                value={level}
                onChange={(event) => setLevel(event.target.value)}
                className="ui-input"
              >
                <option value="all">All levels</option>
                {CEFR_LEVELS.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="enrollment-filter" className="ui-label">
                Enrollment
              </label>
              <select
                id="enrollment-filter"
                value={enrollmentFilter}
                onChange={(event) =>
                  setEnrollmentFilter(event.target.value as EnrollmentFilter)
                }
                className="ui-input"
              >
                <option value="all">All courses</option>
                <option value="enrolled">Enrolled</option>
                <option value="available">Not enrolled</option>
              </select>
            </div>
            <div>
              <label htmlFor="course-sort" className="ui-label">
                Sort
              </label>
              <select
                id="course-sort"
                value={sort}
                onChange={(event) => setSort(event.target.value as CourseSort)}
                className="ui-input"
              >
                <option value="default">Default order</option>
                <option value="title-asc">Title A-Z</option>
                <option value="title-desc">Title Z-A</option>
              </select>
            </div>
            {hasActiveFilters ? (
              <div className="sm:col-span-2 xl:col-span-3">
                <Button variant="ghost" onClick={clearFilters}>
                  Clear filters
                </Button>
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="ui-section-title">Available courses</h2>
            <p className="text-sm text-muted-strong" role="status">
              {visibleCourses.length} {visibleCourses.length === 1 ? 'course' : 'courses'}
            </p>
          </div>

          {visibleCourses.length === 0 ? (
            <EmptyState
              title={hasActiveFilters ? 'No matching courses' : 'No courses available yet'}
              message={
                hasActiveFilters
                  ? 'Try a different search or filter.'
                  : 'Published courses will appear here when they are available.'
              }
            />
          ) : (
            <div className="ui-card-grid">
              {visibleCourses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  )
}
