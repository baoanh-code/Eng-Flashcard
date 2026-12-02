import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { buildCatalog } from './buildCatalog.js'

describe('canonical A2 production dataset', () => {
  it('makes every valid source row available with complete rich fields', () => {
    const text = readFileSync(path.join(process.cwd(), 'public', 'vocabulary', 'a2.csv'), 'utf8')
    const catalog = buildCatalog([{ path: '/vocabulary/a2.csv', text }])
    expect(catalog.hasErrors).toBe(false)
    expect(catalog.records).toHaveLength(792)
    expect(new Set(catalog.records.map((record) => record.term.toLocaleLowerCase('en'))).size).toBe(792)
    expect(catalog.indexes.byId.size).toBe(792)
    expect(catalog.records.every((record) => record.examples.length === 2)).toBe(true)
    expect(catalog.records.every((record) => record.partOfSpeech && record.pattern && record.ipa)).toBe(true)
  })
})
