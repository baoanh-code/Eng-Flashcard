import { describe, expect, it } from 'vitest'
import { createQuestion } from './createQuestion.js'

const records = [
  { id: 'a', term: 'one', definition: 'một' }, { id: 'b', term: 'two', definition: 'hai' },
  { id: 'c', term: 'three', definition: 'ba' }, { id: 'd', term: 'four', definition: 'bốn' },
  { id: 'e', term: 'two-alt', definition: ' HAI ' }, { id: 'f', term: 'five', definition: 'năm' },
  { id: 'g', term: 'six', definition: 'sáu' }, { id: 'h', term: 'seven', definition: 'bảy' },
]

describe('createQuestion', () => {
  it('includes one correct answer and unique displayed definitions', () => {
    const question = createQuestion(records[0], records, records, () => 0)
    expect(question.options).toHaveLength(4)
    expect(question.options.filter((item) => item.id === 'a')).toHaveLength(1)
    expect(new Set(question.options.map((item) => item.definition)).size).toBe(4)
    expect(question.distractorIds).not.toContain('a')
    expect(question.distractorIds).not.toContain('e')
  })

  it('uses an honest smaller option count for a small pool', () => {
    expect(createQuestion(records[0], records.slice(0, 2), records.slice(0, 2)).options).toHaveLength(2)
  })

  it('avoids the preceding distractors and generates fresh retry choices when alternatives exist', () => {
    const first = createQuestion(records[0], records, records, () => 0)
    const retry = createQuestion(records[0], records, records, () => 0, {
      distractorUsage: Object.fromEntries(first.distractorIds.map((id) => [id, 1])),
      recentDistractorIds: first.distractorIds,
      previousOptionIds: first.options.map((option) => option.id),
    })
    expect(retry.distractorIds).not.toEqual(first.distractorIds)
    expect(retry.distractorIds.some((id) => !first.distractorIds.includes(id))).toBe(true)
  })

  it('distributes distractor use across the eligible pool', () => {
    let context = { distractorUsage: {}, recentDistractorIds: [] }
    for (let index = 0; index < 6; index += 1) {
      const question = createQuestion(records[0], records, records, () => 0, context)
      const usage = { ...context.distractorUsage }
      question.distractorIds.forEach((id) => { usage[id] = (usage[id] ?? 0) + 1 })
      context = { distractorUsage: usage, recentDistractorIds: question.distractorIds }
    }
    const counts = Object.values(context.distractorUsage)
    expect(new Set(Object.keys(context.distractorUsage))).toEqual(new Set(['b', 'c', 'd', 'f', 'g', 'h']))
    expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1)
  })

  it('shuffles the correct answer into different visible positions', () => {
    const randomValues = [0.1, 0.8, 0.3, 0.7, 0.2, 0.9]
    const makeRandom = (offset) => {
      let index = offset
      return () => randomValues[index++ % randomValues.length]
    }
    const positions = [0, 1, 2, 3].map((offset) => createQuestion(records[0], records, records, makeRandom(offset)).options.findIndex((item) => item.id === 'a'))
    expect(new Set(positions).size).toBeGreaterThan(1)
  })
})
