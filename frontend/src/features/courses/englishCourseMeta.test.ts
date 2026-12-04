import { describe, expect, it } from 'vitest'

import { ENGLISH_CATEGORIES, getCourseMeta } from './englishCourseMeta'

const baseCourse = {
  id: 'course-1',
  title: 'English Grammar Essentials',
  teacherId: 'teacher-1',
  isPublished: true,
  isEnrolled: false,
}

describe('englishCourseMeta', () => {
  it('reads learning metadata from real course descriptions', () => {
    const meta = getCourseMeta({
      ...baseCourse,
      description:
        'Understand core grammar.\nCategory: Grammar\nLevel: B1\nDuration: 5 weeks',
    })

    expect(meta.category).toBe('Grammar')
    expect(meta.level).toBe('B1')
    expect(meta.duration).toBe('5 weeks')
    expect(meta.summary).toBe('Understand core grammar.')
  })

  it('falls back safely when metadata is missing', () => {
    const meta = getCourseMeta({
      ...baseCourse,
      title: 'English Foundations A2',
      description: 'A friendly course for everyday practice.',
    })

    expect(meta.category).toBe('General English')
    expect(meta.level).toBe('A2')
    expect(meta.duration).toBeUndefined()
    expect(meta.summary).toBe('A friendly course for everyday practice.')
  })

  it('exposes all required English-learning categories', () => {
    expect(ENGLISH_CATEGORIES).toHaveLength(11)
    expect(ENGLISH_CATEGORIES).toContain('IELTS Preparation')
    expect(ENGLISH_CATEGORIES).toContain('Speaking and Pronunciation')
  })
})
