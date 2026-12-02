import { readFile } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { buildCatalog } from '../src/data/import/buildCatalog.js'
import { findVocabularyQualityIssues } from '../src/data/import/vocabularyQuality.js'

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const levelIds = ['a1', 'a2', 'b1', 'b2']
const sources = []
let failed = false

for (const levelId of levelIds) {
  const absolutePath = path.join(projectRoot, 'public', 'vocabulary', `${levelId}.csv`)
  let text
  try {
    text = await readFile(absolutePath, 'utf8')
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error
    if (levelId === 'a1') {
      console.error('[ERROR] public/vocabulary/a1.csv is required.')
      failed = true
    } else {
      console.log(`[INFO] ${levelId.toUpperCase()}: Chưa có dữ liệu.`)
    }
    continue
  }

  if (text.includes('\uFFFD')) {
    console.error(`[ERROR] ${levelId.toUpperCase()}: invalid UTF-8 replacement characters detected.`)
    failed = true
  }

  sources.push({ path: `/vocabulary/${levelId}.csv`, text })
}

const catalog = buildCatalog(sources)
const qualityIssues = findVocabularyQualityIssues(catalog.records)

for (const diagnostic of catalog.diagnostics) {
  const location = diagnostic.row ? `${diagnostic.source}:${diagnostic.row}` : diagnostic.source
  const output = `[${diagnostic.severity.toUpperCase()}] ${diagnostic.code} ${location} — ${diagnostic.message}`
  if (diagnostic.severity === 'error') console.error(output)
  else console.warn(output)
}

for (const issue of qualityIssues) console.error(`[ERROR] ${issue.type} ${issue.id}`)
for (const levelId of levelIds) {
  const count = catalog.indexes.byLevel.get(levelId)?.length ?? 0
  if (count) console.log(`[OK] ${levelId.toUpperCase()}: ${count} vocabulary entries.`)
}

console.log(`Validated ${catalog.records.length} vocabulary entries across ${sources.length} available CEFR level file(s).`)
if (failed || catalog.hasErrors || qualityIssues.length) process.exitCode = 1
