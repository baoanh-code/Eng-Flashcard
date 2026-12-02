import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { buildCatalog } from './buildCatalog.js'

describe('canonical A1 production dataset', () => {
  it('makes every valid source row available with a stable unique ID', () => {
    const text = readFileSync(path.join(process.cwd(), 'public', 'vocabulary', 'a1.csv'), 'utf8')
    const catalog = buildCatalog([{ path: '/vocabulary/a1.csv', text }])
    expect(catalog.hasErrors).toBe(false)
    expect(catalog.records).toHaveLength(890)
    expect(new Set(catalog.records.map((record) => record.term.toLocaleLowerCase('en'))).size).toBe(890)
    expect(catalog.indexes.byId.size).toBe(890)
    expect(catalog.records.every((record) => record.examples.length === 2)).toBe(true)
  })
})
