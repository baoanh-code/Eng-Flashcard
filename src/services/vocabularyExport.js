function safeCell(value) {
  const text = String(value ?? '').replace(/\r\n?/g, '\n')
  return /^[=+\-@]/.test(text) ? `'${text}` : text
}

function csvCell(value) {
  const text = safeCell(value)
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function serializeVocabulary(records, format) {
  if (format === 'tsv') return `\uFEFFTerm\tDefinition\n${records.map((record) => `${safeCell(record.term).replace(/[\t\n]+/g, ' ')}\t${safeCell(record.definition).replace(/[\t\n]+/g, ' ')}`).join('\n')}`
  const rows = records.map((record) => [record.term, record.definition, record.partOfSpeech, record.pattern, record.examples?.join(' | '), record.ipa].map(csvCell).join(','))
  return `\uFEFFTerm,Definition,Part of speech,Pattern,Examples,Phonetic\n${rows.join('\n')}`
}

export function exportFilename(levelId, format) {
  return `${levelId}-vocabulary.${format}`
}
