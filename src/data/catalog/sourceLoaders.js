export async function loadVocabularySource(levelId) {
  const path = `/vocabulary/${levelId}.csv`
  const response = await fetch(path)
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`Unable to load ${path} (${response.status}).`)
  const text = await response.text()
  const contentType = response.headers.get('content-type') ?? ''
  if (contentType.includes('text/html') || /^\s*(?:<!doctype\s+html|<html\b)/i.test(text)) return null
  return { path, text }
}
