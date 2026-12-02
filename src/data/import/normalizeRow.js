import { createDiagnostic, DiagnosticCode } from './diagnostics.js'
import { generateVocabularyId } from './generateVocabularyId.js'
import { normalizeDisplayText, normalizeKey } from './normalizeText.js'

function getSourceContext(source) {
  const normalized = source.replace(/\\/g, '/')
  const levelMatch = normalized.match(/\/vocabulary\/([^/]+?)(?:\.(?:csv|tsv))$/i)
  const filename = normalized.split('/').pop() ?? ''
  return {
    filename,
    level: levelMatch?.[1]?.toLocaleLowerCase('en') ?? '',
  }
}

export function normalizeRow({ row, source }) {
  const diagnostics = []
  const sourceContext = getSourceContext(source)
  const term = normalizeDisplayText(row.values.term)
  const definition = normalizeDisplayText(row.values.definition)

  if (!sourceContext.level || !/^[a-z][a-z0-9-]*$/.test(sourceContext.level)) {
    diagnostics.push(createDiagnostic({
      code: DiagnosticCode.INVALID_LEVEL,
      message: 'Level must be derived from a CSV filename such as vocabulary/a1.csv.',
      row: row.row,
      source,
    }))
  }

  const declaredLevel = normalizeKey(row.values.level)
  if (declaredLevel && declaredLevel !== sourceContext.level) {
    diagnostics.push(createDiagnostic({
      code: DiagnosticCode.INVALID_LEVEL,
      message: `Declared level “${declaredLevel}” conflicts with filename level “${sourceContext.level}”.`,
      row: row.row,
      source,
    }))
  }

  if (!term) {
    diagnostics.push(createDiagnostic({
      code: DiagnosticCode.MISSING_TERM,
      message: 'Vocabulary row is missing a term.',
      row: row.row,
      source,
    }))
  }

  if (!definition) {
    diagnostics.push(createDiagnostic({
      code: DiagnosticCode.MISSING_DEFINITION,
      message: 'Vocabulary row is missing a definition.',
      row: row.row,
      source,
    }))
  }

  if (diagnostics.some((diagnostic) => diagnostic.severity === 'error')) {
    return { diagnostics, record: null }
  }

  const examples = normalizeDisplayText(row.values.example)
    .split(/\s*\|\s*/)
    .map((value) => normalizeDisplayText(value))
    .filter(Boolean)

  const record = Object.freeze({
    id: generateVocabularyId({ level: sourceContext.level, term }),
    level: sourceContext.level,
    term,
    definition,
    example: examples[0] ?? null,
    examples: Object.freeze(examples),
    exampleTranslation: normalizeDisplayText(row.values.exampleTranslation) || null,
    ipa: normalizeDisplayText(row.values.ipa) || null,
    partOfSpeech: normalizeDisplayText(row.values.partOfSpeech) || null,
    pattern: normalizeDisplayText(row.values.pattern) || null,
  })

  return { diagnostics, record }
}
