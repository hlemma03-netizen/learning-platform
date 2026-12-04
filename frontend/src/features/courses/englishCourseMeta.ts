import type { Course } from './types'

export const ENGLISH_CATEGORIES = [
  'Beginner English',
  'Everyday English and Conversation',
  'Grammar',
  'Vocabulary',
  'Listening',
  'Speaking and Pronunciation',
  'Reading Comprehension',
  'Writing',
  'Business English',
  'Academic English',
  'IELTS Preparation',
] as const

export const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const

export type EnglishCategory = (typeof ENGLISH_CATEGORIES)[number]

export interface CourseMeta {
  category: string
  level: string
  duration?: string
  summary: string
}

function metadataValue(description: string, label: string): string | undefined {
  const match = description.match(new RegExp(`^${label}:\\s*(.+)$`, 'im'))
  return match?.[1]?.trim()
}

function inferLevel(course: Course): string {
  const haystack = `${course.title} ${course.description ?? ''}`
  const match = haystack.match(/\b(A1|A2|B1|B2|C1|C2)\b/i)
  return match ? match[1].toUpperCase() : 'All levels'
}

export function getCourseMeta(course: Course): CourseMeta {
  const description = course.description ?? ''
  const category = metadataValue(description, 'Category')
  const level = metadataValue(description, 'Level') ?? inferLevel(course)
  const duration = metadataValue(description, 'Duration')
  const summary = description
    .split(/\r?\n/)
    .filter((line) => !/^(Category|Level|Duration):/i.test(line.trim()))
    .join(' ')
    .trim()

  return {
    category: ENGLISH_CATEGORIES.includes(category as EnglishCategory)
      ? (category as EnglishCategory)
      : 'General English',
    level,
    duration,
    summary: summary || 'An English course in this platform catalog.',
  }
}
