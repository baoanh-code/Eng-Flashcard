import { describe, expect, it } from 'vitest'
import { createDefaultProgress } from '../../services/progressStorage.js'
import { progressReducer } from './progressReducer.js'

describe('progressReducer', () => {
  it('keeps learned and review statuses mutually exclusive', () => {
    let state = createDefaultProgress()
    state = progressReducer(state, { type: 'markLearned', id: 'one' })
    state = progressReducer(state, { type: 'markReview', id: 'one' })
    expect(state).toMatchObject({ learnedIds: [], reviewIds: ['one'] })
  })

  it('resets one level without touching unrelated IDs', () => {
    const state = { ...createDefaultProgress(), learnedIds: ['a1-a', 'b1-b'], reviewIds: ['a1-c'], lastSession: { levelId: 'a1', mode: 'flashcards', updatedAt: '2026-12-02T00:00:00.000Z' } }
    const next = progressReducer(state, { type: 'resetLevel', ids: ['a1-a', 'a1-c'], levelId: 'a1' })
    expect(next.learnedIds).toEqual(['b1-b'])
    expect(next.reviewIds).toEqual([])
    expect(next.lastSession).toBeNull()
  })

  it('changes one mode order without resetting progress', () => {
    const state = { ...createDefaultProgress(), learnedIds: ['a1-a'] }
    const next = progressReducer(state, { type: 'setStudyOrder', mode: 'writing', studyOrder: 'random' })
    expect(next.learnedIds).toEqual(['a1-a'])
    expect(next.settings.studyOrderByMode.writing).toBe('random')
  })

  it('keeps same-spelling vocabulary isolated through level-aware IDs', () => {
    let state = createDefaultProgress()
    state = progressReducer(state, { type: 'markReview', id: 'a1-same-term' })
    state = progressReducer(state, { type: 'markLearned', id: 'b1-same-term' })
    expect(state.reviewIds).toEqual(['a1-same-term'])
    expect(state.learnedIds).toEqual(['b1-same-term'])
  })
})
