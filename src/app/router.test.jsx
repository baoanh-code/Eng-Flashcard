import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { clearCatalogCacheForTests } from '../data/catalog/loadLevelCatalog.js'
import { AppProviders } from './providers.jsx'
import { AppRouter } from './router.jsx'

const a1Csv = 'Term,Definition,Part of speech,Pattern,Examples,Topic,Phonetic\na,một,Mạo từ,a + noun,I have a dog. | She has a cat.,A1,/ə/'
const b1Csv = 'Term,Definition\nachieve,đạt được'

describe('application routes', () => {
  beforeEach(() => {
    window.localStorage.clear()
    clearCatalogCacheForTests()
    vi.stubGlobal('fetch', vi.fn(async (url) => String(url).endsWith('/vocabulary/a1.csv') ? new Response(a1Csv) : new Response('', { status: 404 })))
  })
  afterEach(() => {
    window.localStorage.clear()
    vi.unstubAllGlobals()
  })

  it('renders the CEFR level discovery route through the application shell', async () => {
    render(<MemoryRouter initialEntries={['/levels']}><AppProviders><AppRouter /></AppProviders></MemoryRouter>)
    expect(screen.getByRole('heading', { level: 1, name: 'Chọn cấp độ phù hợp với bạn.' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Điều hướng chính' })).toBeInTheDocument()
    expect(await screen.findByText('1 từ · 0% đã học')).toBeInTheDocument()
  })

  it('redirects legacy topic bookmarks to the corresponding level', async () => {
    render(<MemoryRouter initialEntries={['/levels/general/topics/food']}><AppProviders><AppRouter /></AppProviders></MemoryRouter>)
    expect(await screen.findByRole('heading', { level: 1, name: 'Từ vựng A1' })).toBeInTheDocument()
  })

  it('keeps global navigation on the selected CEFR level', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url) => String(url).endsWith('/vocabulary/b1.csv') ? new Response(b1Csv) : String(url).endsWith('/vocabulary/a1.csv') ? new Response(a1Csv) : new Response('', { status: 404 })))
    render(<MemoryRouter initialEntries={['/levels/b1']}><AppProviders><AppRouter /></AppProviders></MemoryRouter>)
    expect(await screen.findByRole('heading', { level: 1, name: 'Từ vựng B1' })).toBeInTheDocument()
    const navigation = screen.getByRole('navigation', { name: 'Điều hướng chính' })
    expect(within(navigation).getByRole('link', { name: 'Ôn tập' })).toHaveAttribute('href', '/levels/b1/review')
    expect(within(navigation).getByRole('link', { name: 'Từ vựng' })).toHaveAttribute('href', '/vocabulary?level=b1')
    expect(within(navigation).getByRole('link', { name: 'Tiến độ' })).toHaveAttribute('href', '/levels/b1/progress')
  })

  it('continues the last valid non-A1 session from home', async () => {
    window.localStorage.setItem('fl-eng.progress', JSON.stringify({
      version: 4,
      learnedIds: [],
      reviewIds: [],
      lastSession: { levelId: 'b1', mode: 'writing', updatedAt: '2026-12-02T00:00:00.000Z' },
      settings: { studyOrderByMode: { flashcards: 'original', 'multiple-choice': 'original', writing: 'original', matching: 'original' } },
    }))
    vi.stubGlobal('fetch', vi.fn(async (url) => String(url).endsWith('/vocabulary/b1.csv') ? new Response(b1Csv) : String(url).endsWith('/vocabulary/a1.csv') ? new Response(a1Csv) : new Response('', { status: 404 })))
    render(<MemoryRouter initialEntries={['/']}><AppProviders><AppRouter /></AppProviders></MemoryRouter>)
    expect(await screen.findByRole('link', { name: /Học tiếp/ })).toHaveAttribute('href', '/levels/b1/study/writing')
  })

  it('distinguishes an unavailable review catalog from an empty review queue', async () => {
    render(<MemoryRouter initialEntries={['/levels/a2/review']}><AppProviders><AppRouter /></AppProviders></MemoryRouter>)
    expect(await screen.findByRole('heading', { level: 1, name: 'A2 · Chưa có dữ liệu' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 1, name: 'Không có từ cần ôn' })).not.toBeInTheDocument()
  })

  it('does not hard-code future CEFR levels as unavailable in the vocabulary selector', async () => {
    render(<MemoryRouter initialEntries={['/vocabulary?level=a1']}><AppProviders><AppRouter /></AppProviders></MemoryRouter>)
    expect(await screen.findByRole('option', { name: 'A2' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'B1' })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: /Chưa có dữ liệu/ })).not.toBeInTheDocument()
  })

  it('renders the not found route', () => {
    render(<MemoryRouter initialEntries={['/khong-ton-tai']}><AppProviders><AppRouter /></AppProviders></MemoryRouter>)
    expect(screen.getByRole('heading', { level: 1, name: 'Không tìm thấy trang' })).toBeInTheDocument()
  })
})
