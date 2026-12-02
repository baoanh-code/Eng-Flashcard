import { describe, expect, it } from 'vitest'
import { buildCatalog } from './buildCatalog.js'
import { DiagnosticCode } from './diagnostics.js'

function source(text, level = 'a1', extension = 'csv') {
  return { path: `/vocabulary/${level}.${extension}`, text }
}

describe('buildCatalog', () => {
  it('parses the level CSV shape, quoted UTF-8 and two examples', () => {
    const catalog = buildCatalog([source('\uFEFFTerm,Definition,Part of speech,Pattern,Examples,Topic,Phonetic\n"library","thư viện",Danh từ,"library + noun","The library has books, maps, and computers. | I study at the library.",Basic,/ˈlaɪ.brer.i/')])
    expect(catalog.hasErrors).toBe(false)
    expect(catalog.records[0]).toEqual({
      id: 'a1-library', level: 'a1', term: 'library', definition: 'thư viện',
      partOfSpeech: 'Danh từ', pattern: 'library + noun', ipa: '/ˈlaɪ.brer.i/',
      example: 'The library has books, maps, and computers.',
      examples: ['The library has books, maps, and computers.', 'I study at the library.'],
      exampleTranslation: null,
    })
  })

  it('supports headerless two-column TSV fixtures', () => {
    const catalog = buildCatalog([source('teacher\tgiáo viên\nstudent\thọc sinh', 'a2', 'tsv')])
    expect(catalog.records).toHaveLength(2)
    expect(catalog.records[0]).toMatchObject({ id: 'a2-teacher', term: 'teacher', definition: 'giáo viên' })
  })

  it('accepts a future CEFR CSV with only the required columns', () => {
    const catalog = buildCatalog([source('Term,Definition\nachieve,đạt được', 'b1')])
    expect(catalog.hasErrors).toBe(false)
    expect(catalog.records).toEqual([expect.objectContaining({ id: 'b1-achieve', level: 'b1', term: 'achieve', definition: 'đạt được' })])
  })

  it('keeps IDs stable when descriptive fields change', () => {
    const first = buildCatalog([source('Term,Definition,Examples\nclassroom,lớp học,This is my classroom.')])
    const second = buildCatalog([source('Term,Definition,Examples\nclassroom,phòng học,Our classroom is bright.')])
    expect(first.records[0].id).toBe(second.records[0].id)
  })

  it('retains valid rows while reporting invalid rows and level conflicts', () => {
    const catalog = buildCatalog([source('Term,Definition,Level\nbook,sách,A1\n,thiếu từ,A1\npen,,A1\nruler,thước,B1')])
    expect(catalog.records.map((record) => record.term)).toEqual(['book'])
    expect(catalog.diagnostics.map((item) => item.code)).toEqual(expect.arrayContaining([DiagnosticCode.MISSING_TERM, DiagnosticCode.MISSING_DEFINITION, DiagnosticCode.INVALID_LEVEL]))
  })

  it('detects normalized duplicate terms and generated-ID collisions', () => {
    const duplicate = buildCatalog([source('Term,Definition\nTeacher,giáo viên\n teacher ,thầy giáo')])
    const collision = buildCatalog([source("Term,Definition\ncan't,không thể\ncant,lời nói sáo rỗng")])
    expect(duplicate.diagnostics.some((item) => item.code === DiagnosticCode.DUPLICATE_TERM)).toBe(true)
    expect(collision.diagnostics.some((item) => item.code === DiagnosticCode.DUPLICATE_ID)).toBe(true)
  })

  it('builds level and search indexes for several thousand records', () => {
    const rows = ['Term,Definition']
    for (let index = 0; index < 5000; index += 1) rows.push(`word ${index},nghĩa ${index}`)
    const catalog = buildCatalog([source(rows.join('\n'))])
    expect(catalog.records).toHaveLength(5000)
    expect(catalog.indexes.byLevel.get('a1')).toHaveLength(5000)
    expect(catalog.indexes.searchIndex.get('a1-word-4999')).toEqual({ definition: 'nghĩa 4999', term: 'word 4999', pattern: '' })
  })
})
