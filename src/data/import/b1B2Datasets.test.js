import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { buildCatalog } from './buildCatalog.js'

const expectedCounts = { a1: 890, a2: 792, b1: 688, b2: 530 }

function readSource(level) {
  return {
    path: `/vocabulary/${level}.csv`,
    text: readFileSync(path.join(process.cwd(), 'public', 'vocabulary', `${level}.csv`), 'utf8'),
  }
}

describe('canonical B1 and B2 production datasets', () => {
  it.each([['b1', 688], ['b2', 530]])('loads every %s source row with complete rich fields', (level, count) => {
    const catalog = buildCatalog([readSource(level)])
    expect(catalog.hasErrors).toBe(false)
    expect(catalog.records).toHaveLength(count)
    expect(new Set(catalog.records.map((record) => record.term.toLocaleLowerCase('en'))).size).toBe(count)
    expect(catalog.indexes.byId.size).toBe(count)
    expect(catalog.records.every((record) => record.examples.length === 2)).toBe(true)
    expect(catalog.records.every((record) => record.partOfSpeech && record.pattern && record.ipa)).toBe(true)
  })

  it('keeps IDs unique across all four CEFR levels without dropping rows', () => {
    const catalog = buildCatalog(Object.keys(expectedCounts).map(readSource))
    expect(catalog.hasErrors).toBe(false)
    expect(catalog.records).toHaveLength(2900)
    expect(catalog.indexes.byId.size).toBe(2900)
    for (const [level, count] of Object.entries(expectedCounts)) {
      expect(catalog.indexes.byLevel.get(level)).toHaveLength(count)
      expect(catalog.indexes.byLevel.get(level).every((record) => record.id.startsWith(`${level}-`))).toBe(true)
    }
  })
})
