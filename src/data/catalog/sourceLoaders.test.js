import { afterEach, describe, expect, it, vi } from 'vitest'
import { loadVocabularySource } from './sourceLoaders.js'

describe('loadVocabularySource', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('loads the level CSV from the public runtime path', async () => {
    const fetch = vi.fn(async () => new Response('Term,Definition\na,một', { headers: { 'content-type': 'text/csv' } }))
    vi.stubGlobal('fetch', fetch)
    await expect(loadVocabularySource('a1')).resolves.toEqual({ path: '/vocabulary/a1.csv', text: 'Term,Definition\na,một' })
    expect(fetch).toHaveBeenCalledWith('/vocabulary/a1.csv')
  })

  it('treats missing files and SPA fallback HTML as unavailable', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 404 })))
    await expect(loadVocabularySource('a2')).resolves.toBeNull()
    vi.stubGlobal('fetch', vi.fn(async () => new Response('<!doctype html><html></html>', { headers: { 'content-type': 'text/html' } })))
    await expect(loadVocabularySource('b1')).resolves.toBeNull()
  })
})
