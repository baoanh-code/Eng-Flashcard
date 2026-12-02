import { createDiagnostic, DiagnosticCode } from './diagnostics.js'
import { normalizeKey } from './normalizeText.js'
import { normalizeRow } from './normalizeRow.js'
import { parseSource } from './parseSource.js'

export function buildCatalog(sources) {
  const diagnostics = []
  const records = []
  const seenIds = new Map()
  const seenTerms = new Map()

  for (const source of sources) {
    const parsed = parseSource(source)
    diagnostics.push(...parsed.diagnostics)
    for (const row of parsed.rows) {
      const normalized = normalizeRow({ row, source: source.path })
      diagnostics.push(...normalized.diagnostics)
      if (!normalized.record) continue

      const record = normalized.record
      const termKey = `${record.level}:${normalizeKey(record.term)}`

      if (seenTerms.has(termKey)) {
        diagnostics.push(createDiagnostic({
          code: DiagnosticCode.DUPLICATE_TERM,
          message: `Duplicate term “${record.term}” in level “${record.level.toUpperCase()}”; first seen at ${seenTerms.get(termKey)}.`,
          row: row.row,
          source: source.path,
        }))
        continue
      }

      if (seenIds.has(record.id)) {
        diagnostics.push(createDiagnostic({
          code: DiagnosticCode.DUPLICATE_ID,
          message: `Generated ID “${record.id}” collides with ${seenIds.get(record.id)}.`,
          row: row.row,
          source: source.path,
        }))
        continue
      }

      seenTerms.set(termKey, `${source.path}:${row.row}`)
      seenIds.set(record.id, `${source.path}:${row.row}`)
      records.push(record)
    }
  }

  const byId = new Map(records.map((record) => [record.id, record]))
  const byLevel = new Map()
  const searchIndex = new Map()

  for (const record of records) {
    if (!byLevel.has(record.level)) byLevel.set(record.level, [])
    byLevel.get(record.level).push(record)
    searchIndex.set(record.id, Object.freeze({
      definition: normalizeKey(record.definition),
      term: normalizeKey(record.term),
      pattern: normalizeKey(record.pattern),
    }))
  }

  return Object.freeze({
    diagnostics: Object.freeze(diagnostics),
    hasErrors: diagnostics.some((diagnostic) => diagnostic.severity === 'error'),
    indexes: Object.freeze({ byId, byLevel, searchIndex }),
    records: Object.freeze(records),
  })
}
