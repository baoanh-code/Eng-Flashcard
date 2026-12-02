import { normalizeKey } from '../../data/import/normalizeText.js'
import { getRecordStatus } from '../progress/progressSelectors.js'

export function filterVocabulary(records, { level = 'a1', query = '', status = 'all' }, progress, searchIndex) {
  const key = normalizeKey(query)
  return records.filter((record) => {
    if (record.level !== level) return false
    if (status !== 'all' && getRecordStatus(record.id, progress) !== status) return false
    if (!key) return true
    const indexed = searchIndex.get(record.id)
    return indexed?.term.includes(key) || indexed?.definition.includes(key) || (indexed?.pattern ?? '').includes(key)
  })
}
