import { slugify } from './normalizeText.js'

export function generateVocabularyId({ level, term }) {
  const segments = [slugify(level), slugify(term)]
  if (segments.some((segment) => !segment)) return ''
  return segments.join('-')
}
