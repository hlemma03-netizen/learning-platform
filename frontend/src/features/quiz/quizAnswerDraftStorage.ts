import type { QuizAnswerDraft } from './types'

const storagePrefix = 'learning-platform:quiz-draft:'

export function quizAnswerDraftKey(attemptId: string) {
  return `${storagePrefix}${attemptId}`
}

function getStorage(): Storage | null {
  try {
    return window.sessionStorage
  } catch {
    return null
  }
}

function removeDraft(storage: Storage | null, key: string) {
  if (!storage) return false
  try {
    storage.removeItem(key)
    return true
  } catch {
    return false
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function normalizeAnswers(
  value: unknown,
): Record<string, QuizAnswerDraft> | null {
  const source =
    isRecord(value) && isRecord(value.answers) ? value.answers : value
  if (!isRecord(source)) return null

  const answers: Record<string, QuizAnswerDraft> = {}
  for (const [questionId, entry] of Object.entries(source)) {
    if (!questionId || !isRecord(entry)) continue

    const draft: QuizAnswerDraft = {}
    if (typeof entry.selectedOptionId === 'string' && entry.selectedOptionId) {
      draft.selectedOptionId = entry.selectedOptionId
    }
    if (typeof entry.answerText === 'string') {
      draft.answerText = entry.answerText
    }
    if (draft.selectedOptionId || draft.answerText !== undefined) {
      answers[questionId] = draft
    }
  }

  return Object.keys(answers).length > 0 ? answers : null
}

export function readQuizAnswerDraft(
  attemptId: string,
): Record<string, QuizAnswerDraft> | null {
  if (!attemptId) return null
  const storage = getStorage()
  if (!storage) return null

  const key = quizAnswerDraftKey(attemptId)
  let raw: string | null
  try {
    raw = storage.getItem(key)
  } catch {
    return null
  }
  if (!raw) return null

  try {
    const answers = normalizeAnswers(JSON.parse(raw) as unknown)
    if (!answers) {
      removeDraft(storage, key)
      return null
    }
    return answers
  } catch {
    removeDraft(storage, key)
    return null
  }
}

export function writeQuizAnswerDraft(
  attemptId: string,
  answers: Record<string, QuizAnswerDraft>,
) {
  if (!attemptId) return
  const storage = getStorage()
  if (!storage) return

  const key = quizAnswerDraftKey(attemptId)
  const normalized = normalizeAnswers(answers)
  if (!normalized) {
    removeDraft(storage, key)
    return
  }

  try {
    storage.setItem(key, JSON.stringify(normalized))
  } catch {
    removeDraft(storage, key)
  }
}

export function clearQuizAnswerDraft(attemptId: string) {
  if (!attemptId) return
  removeDraft(getStorage(), quizAnswerDraftKey(attemptId))
}
