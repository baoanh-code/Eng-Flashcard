import { describe, expect, it, vi } from 'vitest'
import { createDefaultProgress, loadProgress, PROGRESS_STORAGE_KEY, sanitizeProgress, saveProgress } from './progressStorage.js'

describe('progress storage', () => {
  it('recovers from corrupt and unsupported future data', () => {
    expect(loadProgress({ getItem: () => '{bad json' }).status).toBe('recovered')
    expect(loadProgress({ getItem: () => JSON.stringify({ version: 99 }) }).progress).toEqual(createDefaultProgress())
  })

  it('sanitizes current IDs, preferences and a level-only last session', () => {
    const value = sanitizeProgress({ version: 4, learnedIds: ['a', 'a'], reviewIds: ['a', 'b'], lastSession: { levelId: 'a1', mode: 'writing', updatedAt: '2026-12-02T00:00:00.000Z' }, settings: { studyOrderByMode: { writing: 'random' } } })
    expect(value.learnedIds).toEqual(['a'])
    expect(value.reviewIds).toEqual(['b'])
    expect(value.lastSession).toMatchObject({ levelId: 'a1', mode: 'writing' })
    expect(value.settings.studyOrderByMode.writing).toBe('random')
  })

  it('clears incompatible corpus IDs while preserving study preferences', () => {
    const storage = { getItem: () => JSON.stringify({ version: 3, learnedIds: ['general-food-rice'], reviewIds: ['general-family-mother'], lastSession: { levelId: 'general', topicId: 'food', mode: 'flashcards', updatedAt: '2026-10-19T00:00:00.000Z' }, settings: { studyOrderByMode: { flashcards: 'random', 'multiple-choice': 'original', writing: 'random', matching: 'original' } } }) }
    expect(loadProgress(storage).progress).toEqual({ ...createDefaultProgress(), settings: { studyOrderByMode: { flashcards: 'random', 'multiple-choice': 'original', writing: 'random', matching: 'original' } } })
  })

  it('serializes a clean current payload', () => {
    const setItem = vi.fn()
    const progress = createDefaultProgress()
    progress.learnedIds = ['a1-a']
    expect(saveProgress(progress, { setItem }).status).toBe('ready')
    expect(setItem).toHaveBeenCalledWith(PROGRESS_STORAGE_KEY, JSON.stringify(progress))
  })

  it('continues safely when storage is unavailable or rejects writes', () => {
    expect(loadProgress(null).status).toBe('unavailable')
    expect(saveProgress(createDefaultProgress(), null).status).toBe('unavailable')
    expect(saveProgress(createDefaultProgress(), { setItem: () => { throw new Error('quota') } }).status).toBe('write-error')
  })
})
