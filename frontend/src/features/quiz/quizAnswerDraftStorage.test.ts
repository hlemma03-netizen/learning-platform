import { afterEach, describe, expect, it } from 'vitest'

import {
  clearQuizAnswerDraft,
  quizAnswerDraftKey,
  readQuizAnswerDraft,
  writeQuizAnswerDraft,
} from './quizAnswerDraftStorage'

afterEach(() => {
  window.sessionStorage.clear()
})

describe('quizAnswerDraftStorage', () => {
  it('stores and reads answers under the attempt id key', () => {
    writeQuizAnswerDraft('attempt-1', {
      'question-1': { selectedOptionId: 'option-1' },
      'question-2': { answerText: 'My answer' },
    })

    expect(
      window.sessionStorage.getItem(quizAnswerDraftKey('attempt-1')),
    ).not.toBeNull()
    expect(
      window.sessionStorage.getItem(quizAnswerDraftKey('attempt-2')),
    ).toBeNull()
    expect(readQuizAnswerDraft('attempt-1')).toEqual({
      'question-1': { selectedOptionId: 'option-1' },
      'question-2': { answerText: 'My answer' },
    })
  })

  it('reads answer drafts saved in an older wrapper shape', () => {
    window.sessionStorage.setItem(
      quizAnswerDraftKey('attempt-1'),
      JSON.stringify({ answers: { 'question-1': { selectedOptionId: 'option-1' } } }),
    )

    expect(readQuizAnswerDraft('attempt-1')).toEqual({
      'question-1': { selectedOptionId: 'option-1' },
    })
  })

  it('removes malformed JSON and invalid entries safely', () => {
    window.sessionStorage.setItem(quizAnswerDraftKey('attempt-1'), '{not json')
    expect(readQuizAnswerDraft('attempt-1')).toBeNull()
    expect(window.sessionStorage.getItem(quizAnswerDraftKey('attempt-1'))).toBeNull()

    window.sessionStorage.setItem(
      quizAnswerDraftKey('attempt-1'),
      JSON.stringify({ 'question-1': { selectedOptionId: 42 } }),
    )
    expect(readQuizAnswerDraft('attempt-1')).toBeNull()
  })

  it('clears only the matching attempt draft', () => {
    writeQuizAnswerDraft('attempt-1', { 'question-1': { answerText: 'one' } })
    writeQuizAnswerDraft('attempt-2', { 'question-1': { answerText: 'two' } })

    clearQuizAnswerDraft('attempt-1')

    expect(readQuizAnswerDraft('attempt-1')).toBeNull()
    expect(readQuizAnswerDraft('attempt-2')).toEqual({
      'question-1': { answerText: 'two' },
    })
  })
})
