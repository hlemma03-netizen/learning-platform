import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'

import { CourseCard } from '@/features/courses/components/CourseCard'
import { toCourse } from '@/features/courses/types'
import { backendCourse } from '@/test/fixtures'

function renderCard(course: ReturnType<typeof toCourse>) {
  return render(
    <MemoryRouter>
      <CourseCard course={course} />
    </MemoryRouter>,
  )
}

describe('CourseCard', () => {
  it('shows course metadata derived from the description', () => {
    renderCard(toCourse(backendCourse))

    expect(screen.getByRole('heading', { name: 'English Foundations' })).toBeInTheDocument()
    expect(
      screen.getByText('Build core grammar and vocabulary skills.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Grammar')).toBeInTheDocument()
    expect(screen.getByText('B1')).toBeInTheDocument()
    expect(screen.getByText('5 weeks')).toBeInTheDocument()
    expect(screen.queryByText('No course image available')).not.toBeInTheDocument()
  })

  it('shows enrollment status and a continue action for enrolled courses', () => {
    const course = toCourse({ ...backendCourse, is_enrolled: true })
    renderCard(course)

    expect(screen.getByText('Enrolled')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Continue learning' })).toHaveAttribute(
      'href',
      `/app/student/courses/${course.id}`,
    )
    expect(screen.queryByRole('link', { name: 'View course' })).not.toBeInTheDocument()
  })

  it('offers a details link when the course is not enrolled', () => {
    renderCard(toCourse(backendCourse))

    expect(screen.getByText('Not enrolled')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'View course' })).toHaveAttribute(
      'href',
      `/app/student/courses/${backendCourse.id}`,
    )
  })

  it('shows the course publication status', () => {
    const published = toCourse(backendCourse)
    const { rerender } = renderCard(published)

    expect(screen.getByText('Published')).toBeInTheDocument()

    rerender(
      <MemoryRouter>
        <CourseCard course={{ ...published, isPublished: false }} />
      </MemoryRouter>,
    )

    expect(screen.getByText('Draft')).toBeInTheDocument()
    expect(screen.queryByText('Published')).not.toBeInTheDocument()
  })

  it('omits duration when the description does not include one', () => {
    renderCard(
      toCourse({
        ...backendCourse,
        description: 'Practice daily conversation.\nCategory: Speaking and Pronunciation',
      }),
    )

    expect(screen.getByText('Speaking and Pronunciation')).toBeInTheDocument()
    expect(screen.queryByText('5 weeks')).not.toBeInTheDocument()
  })
})
