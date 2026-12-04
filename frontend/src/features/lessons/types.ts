export interface BackendLesson {
  id: string
  course_id: string
  title: string
  description: string | null
  content: string | null
  order: number
  is_published: boolean
}

export interface Lesson {
  id: string
  courseId: string
  title: string
  description: string | null
  content: string | null
  order: number
  isPublished: boolean
}

export function toLesson(lesson: BackendLesson): Lesson {
  return {
    id: lesson.id,
    courseId: lesson.course_id,
    title: lesson.title,
    description: lesson.description,
    content: lesson.content,
    order: lesson.order,
    isPublished: lesson.is_published,
  }
}
