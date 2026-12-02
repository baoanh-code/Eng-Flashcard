import { buildCatalog } from '../import/buildCatalog.js'
import { CEFR_LEVEL_IDS } from '../../config/catalog.js'
import { loadVocabularySource } from './sourceLoaders.js'

const catalogCache = new Map()

export function loadLevelCatalog(levelId) {
  const normalizedLevel = String(levelId ?? '').toLocaleLowerCase('en')
  if (catalogCache.has(normalizedLevel)) return catalogCache.get(normalizedLevel)

  const promise = CEFR_LEVEL_IDS.includes(normalizedLevel)
    ? loadVocabularySource(normalizedLevel).then((source) => buildCatalog(source ? [source] : []))
    : Promise.resolve(buildCatalog([]))

  catalogCache.set(normalizedLevel, promise)
  return promise
}

export function clearCatalogCacheForTests() {
  catalogCache.clear()
}
