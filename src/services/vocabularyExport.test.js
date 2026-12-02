import { describe, expect, it } from 'vitest'
import { exportFilename, serializeVocabulary } from './vocabularyExport.js'

const records = [{ term: '=SUM(1,2)', definition: 'công thức, nguy hiểm', partOfSpeech: 'Danh từ', pattern: 'a + noun', examples: ['He said "hello".', 'Then left.'], ipa: '/a/' }]

describe('vocabulary export', () => {
  it('emits rich BOM CSV with quoting and spreadsheet-injection protection', () => {
    const output = serializeVocabulary(records, 'csv')
    expect(output.startsWith('\uFEFFTerm,Definition,Part of speech,Pattern,Examples,Phonetic')).toBe(true)
    expect(output).toContain('"\'=SUM(1,2)"')
    expect(output).toContain('"công thức, nguy hiểm"')
    expect(output).toContain('"He said ""hello"". | Then left."')
  })

  it('normalizes TSV and uses deterministic level filenames', () => {
    expect(serializeVocabulary([{ term: 'ice\tcream', definition: 'kem\nlạnh' }], 'tsv')).toBe('\uFEFFTerm\tDefinition\nice cream\tkem lạnh')
    expect(exportFilename('a1', 'tsv')).toBe('a1-vocabulary.tsv')
  })
})
