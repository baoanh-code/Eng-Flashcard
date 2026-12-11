import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const levelPath = '/levels/a1'
const flashcardPath = `${levelPath}/study/flashcards`
const retryFixture = Array.from({ length: 10 }, (_, index) => ({ term: `word${index}`, definition: `definition ${index}` }))

async function installRetryFixture(page, count = retryFixture.length) {
  const rows = retryFixture.slice(0, count).map(({ term, definition }) => `${term},${definition},noun,,Example ${term},Review,/${term}/`)
  await page.route('**/vocabulary/a1.csv', (route) => route.fulfill({
    body: ['Term,Definition,Part of speech,Pattern,Examples,Topic,Phonetic', ...rows].join('\n'),
    contentType: 'text/csv; charset=utf-8',
  }))
}

async function answerWriting(page, answer) {
  await page.getByLabel('Từ tiếng Anh').fill(answer)
  await page.getByRole('button', { name: 'Kiểm tra' }).click()
}

async function continueSession(page) {
  await page.getByRole('button', { name: 'Tiếp' }).click()
}
const addedLevelCases = [
  { id: 'b1', label: 'B1', count: 688, term: 'absolutely', definition: 'tuyệt đối, hoàn toàn; chắc chắn rồi (đồng ý dứt khoát)', partOfSpeech: 'Trạng từ', ipa: 'ˌæbsəˈluːtli' },
  { id: 'b2', label: 'B2', count: 530, term: 'blame', definition: 'đổ lỗi, quy trách nhiệm cho', partOfSpeech: 'Động từ', ipa: 'bleɪm' },
]

test('loads the public home shell and level availability', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: /Từ vựng thực tế cho mỗi ngày/ })).toBeVisible()
  await expect(page.getByText('890 từ · 0% đã học')).toBeVisible()
  await expect(page.getByText('792 từ · 0% đã học')).toBeVisible()
  await expect(page.getByText('688 từ · 0% đã học')).toBeVisible()
  await expect(page.getByText('530 từ · 0% đã học')).toBeVisible()
  await expect(page.getByText('Chưa có dữ liệu')).toHaveCount(0)
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
})

test('supports direct and legacy routes without topic navigation', async ({ page }) => {
  await page.goto('/levels/general/topics/legacy')
  await expect(page).toHaveURL(/\/levels\/a1$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Từ vựng A1' })).toBeVisible()
  await page.goto('/levels/a2/topics')
  await expect(page).toHaveURL(/\/levels\/a2$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Từ vựng A2' })).toBeVisible()
  await expect(page.getByText('CEFR A2 · 792 từ')).toBeVisible()
  await expect(page.locator('a[href="/levels/a2/review"]')).toHaveCount(1)
  await expect(page.locator('a[href="/vocabulary?level=a2"]')).toHaveCount(1)
  await expect(page.locator('a[href="/levels/a2/progress"]')).toHaveCount(1)
  await page.goto('/levels/a2/study/flashcards')
  await expect(page.locator('.flashcard')).toContainText('ability')
  await expect(page.locator('.flashcard')).toContainText('Danh từ')
  await expect(page.locator('.flashcard')).toContainText('əˈbɪləti')
  await page.goto('/levels/a2/review')
  await expect(page.getByRole('heading', { level: 1, name: 'Không có từ cần ôn' })).toBeVisible()
})

test('continues a valid B1 session from the production runtime CSV', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => window.localStorage.setItem('fl-eng.progress', JSON.stringify({
    version: 4,
    learnedIds: [],
    reviewIds: [],
    lastSession: { levelId: 'b1', mode: 'writing', updatedAt: '2026-12-02T00:00:00.000Z' },
    settings: { studyOrderByMode: { flashcards: 'original', 'multiple-choice': 'original', writing: 'original', matching: 'original' } },
  })))
  await page.reload()
  await expect(page.getByRole('link', { name: /Học tiếp/ })).toHaveAttribute('href', '/levels/b1/study/writing')
})

for (const level of addedLevelCases) {
  test(`${level.label} supports every production learning surface`, async ({ page }) => {
    const basePath = `/levels/${level.id}`
    await page.goto(basePath)
    await expect(page.getByRole('heading', { level: 1, name: `Từ vựng ${level.label}` })).toBeVisible()
    await expect(page.getByText(`CEFR ${level.label} · ${level.count} từ`)).toBeVisible()

    await page.goto(`${basePath}/study/flashcards`)
    const flashcard = page.locator('.flashcard')
    await expect(flashcard).toContainText(level.term)
    await expect(flashcard).toContainText(level.partOfSpeech)
    await expect(flashcard).toContainText(level.ipa)
    await page.getByRole('button', { name: 'Cần ôn' }).click()
    await page.getByLabel('Thứ tự').selectOption('random')
    await expect(page.getByRole('button', { name: 'Xáo lại' })).toBeVisible()

    await page.goto(`${basePath}/review`)
    await expect(page.locator('.flashcard')).toContainText(level.term)

    await page.goto(`${basePath}/study/multiple-choice`)
    await expect(page.locator('.answer-list button')).toHaveCount(4)
    await page.locator('.answer-list button').first().click()
    await expect(page.getByRole('status')).toBeVisible()

    await page.goto(`${basePath}/study/writing`)
    await page.getByLabel('Từ tiếng Anh').fill(level.term)
    await page.getByRole('button', { name: 'Kiểm tra' }).click()
    await expect(page.getByRole('status')).toContainText('Chính xác')

    await page.goto(`${basePath}/study/matching`)
    const terms = page.getByRole('group', { name: 'Từ tiếng Anh' })
    const definitions = page.getByRole('group', { name: 'Nghĩa tiếng Việt' })
    await terms.getByRole('button', { name: level.term, exact: true }).click()
    await definitions.getByRole('button', { name: level.definition, exact: true }).click()
    await expect(terms.getByRole('button', { name: level.term, exact: true })).toHaveCount(0)

    await page.goto(`/vocabulary?level=${level.id}&q=${encodeURIComponent(level.term)}`)
    await expect(page.getByText('1 kết quả')).toBeVisible()
    await expect(page.getByText(level.term, { exact: true })).toBeVisible()

    await page.goto(`${basePath}/progress`)
    await expect(page.getByRole('heading', { level: 1, name: 'Tiến độ từ vựng' })).toBeVisible()
    await expect(page.locator('.progress-summary dl')).toContainText('Cần ôn1')
  })
}

test('flashcard front and back expose the requested CSV fields safely', async ({ page }) => {
  await page.goto(flashcardPath)
  const card = page.locator('.flashcard')
  await expect(card).toContainText('Mạo từ')
  await expect(card).toContainText('a')
  await expect(card).toContainText('ə')
  await expect(card).not.toContainText('một (mạo từ')
  await card.click()
  await expect(card).toContainText('một (mạo từ, đứng trước âm phụ âm)')
  await expect(card).toContainText('Cách dùng')
  await expect(card).toContainText('I have a dog.')
  await expect(card).toContainText('She is a teacher.')
})

test('pronounces a term without flipping the card', async ({ page }) => {
  await page.addInitScript(() => {
    window.__spoken = []
    window.SpeechSynthesisUtterance = class SpeechSynthesisUtterance { constructor(text) { this.text = text } }
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { cancel: () => window.__spoken.push('cancel'), getVoices: () => [{ lang: 'en-US', name: 'English' }], speak: (utterance) => window.__spoken.push(utterance.text) } })
  })
  await page.goto(flashcardPath)
  await page.getByRole('button', { name: /Pronounce a$/ }).click()
  expect(await page.evaluate(() => window.__spoken)).toEqual(['cancel', 'a'])
  await expect(page.locator('.flashcard')).not.toHaveClass(/is-flipped/)
})

test('supports keyboard navigation and ignores Space on focused controls', async ({ page }) => {
  await page.goto(flashcardPath)
  const previous = page.getByRole('button', { name: 'Thẻ trước' })
  await expect(previous).toBeDisabled()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('.flashcard')).toContainText('an')
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator('.flashcard')).toContainText('a')
  const learned = page.getByRole('button', { name: 'Đã biết' })
  await learned.focus()
  await page.keyboard.press('Space')
  await expect(page.locator('.flashcard')).toContainText('an')
  await expect(page.locator('.flashcard')).not.toContainText('about')
  await expect(page.locator('.flashcard')).not.toHaveClass(/is-flipped/)
})

test('persists review progress and removes learned review cards immediately', async ({ page }) => {
  await page.goto(flashcardPath)
  await page.getByRole('button', { name: 'Cần ôn' }).click()
  await expect(page.locator('.flashcard')).toContainText('an')
  await page.getByRole('button', { name: 'Cần ôn' }).click()
  await expect(page.locator('.flashcard')).toContainText('about')
  await page.goto('/levels/a1/review')
  await expect(page.locator('.flashcard')).toContainText('a')
  await page.getByRole('button', { name: 'Đã biết' }).click()
  await expect(page.locator('.flashcard')).toContainText('an')
  await page.reload()
  await expect(page.locator('.flashcard')).toContainText('an')
})

test('delays Multiple Choice retries, refreshes choices, and shares third failures with Review', async ({ page }) => {
  await installRetryFixture(page)
  await page.goto(`${levelPath}/study/multiple-choice`)
  await expect(page.getByRole('heading', { level: 2, name: 'word0' })).toBeVisible()
  const firstOptions = await page.locator('.answer-option').allTextContents()
  await page.locator('.answer-option').filter({ hasNotText: 'definition 0' }).first().click()
  await expect(page.locator('.session-progress__value')).toContainText('001 / 010')
  await continueSession(page)

  for (let index = 1; index <= 3; index += 1) {
    await expect(page.getByRole('heading', { level: 2, name: `word${index}` })).toBeVisible()
    await page.getByRole('button', { name: `definition ${index}` }).click()
    await continueSession(page)
  }

  await expect(page.getByRole('heading', { level: 2, name: 'word0' })).toBeVisible()
  const retryOptions = await page.locator('.answer-option').allTextContents()
  expect(retryOptions).not.toEqual(firstOptions)
  await page.locator('.answer-option').filter({ hasNotText: 'definition 0' }).first().click()
  await continueSession(page)

  for (let index = 4; index <= 8; index += 1) {
    await page.getByRole('button', { name: `definition ${index}` }).click()
    await continueSession(page)
  }

  await expect(page.getByRole('heading', { level: 2, name: 'word0' })).toBeVisible()
  await page.locator('.answer-option').filter({ hasNotText: 'definition 0' }).first().click()
  await continueSession(page)
  await page.getByRole('button', { name: 'definition 9' }).click()
  await continueSession(page)

  const summary = page.getByLabel('Kết quả phiên luyện tập')
  await expect(summary).toContainText('Từ đã ôn10')
  await expect(summary).toContainText('Sai lần đầu1')
  await expect(summary).toContainText('Còn cần ôn1')
  await page.goto('/levels/a1/review')
  await expect(page.locator('.flashcard')).toContainText('word0')
})

test('delays Writing retries and finishes after a pending retry is recovered', async ({ page }) => {
  await installRetryFixture(page, 4)
  await page.goto(`${levelPath}/study/writing`)
  await answerWriting(page, 'wrong')
  await expect(page.locator('.session-progress__value')).toContainText('001 / 004')
  await continueSession(page)

  for (let index = 1; index <= 3; index += 1) {
    await expect(page.getByRole('heading', { level: 2, name: `definition ${index}` })).toBeVisible()
    await answerWriting(page, `word${index}`)
    await continueSession(page)
  }

  await expect(page.getByRole('heading', { level: 2, name: 'definition 0' })).toBeVisible()
  await answerWriting(page, 'word0')
  await continueSession(page)
  const summary = page.getByLabel('Kết quả phiên luyện tập')
  await expect(summary).toContainText('Từ đã ôn4')
  await expect(summary).toContainText('Sai lần đầu1')
  await expect(summary).toContainText('Sửa đúng khi ôn lại1')
  await expect(summary).toContainText('Còn cần ôn0')
  await page.setViewportSize({ width: 320, height: 800 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false)
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
})

test('shows explicit feedback in multiple choice and writing', async ({ page }) => {
  await page.goto(`${levelPath}/study/multiple-choice`)
  await page.getByRole('button', { name: 'một (mạo từ, đứng trước âm phụ âm)' }).click()
  await expect(page.getByRole('status')).toContainText('Chính xác')
  await page.goto(`${levelPath}/study/writing`)
  await page.getByLabel('Từ tiếng Anh').fill(' A ')
  await page.getByRole('button', { name: 'Kiểm tra' }).click()
  await expect(page.getByRole('status')).toContainText('Chính xác')
})

test('persists an independent study order for every mode', async ({ page }) => {
  const modes = ['flashcards', 'multiple-choice', 'writing', 'matching']
  for (const mode of modes) {
    await page.goto(`${levelPath}/study/${mode}`)
    await expect(page.getByLabel('Thứ tự')).toHaveValue('original')
    await page.getByLabel('Thứ tự').selectOption('random')
    await expect(page.getByRole('button', { name: 'Xáo lại' })).toBeVisible()
  }
  for (const mode of modes) {
    await page.goto(`${levelPath}/study/${mode}`)
    await expect(page.getByLabel('Thứ tự')).toHaveValue('random')
  }
})

test('operates the first matching round with the keyboard', async ({ page }) => {
  const definitionsByTerm = new Map([
    ['a', 'một (mạo từ, đứng trước âm phụ âm)'], ['an', 'một (mạo từ, đứng trước âm nguyên âm)'],
    ['about', 'về, liên quan đến'], ['above', 'ở trên, phía trên'], ['across', 'qua, băng qua, bên kia'], ['action', 'hành động, việc làm'],
  ])
  await page.goto(`${levelPath}/study/matching`)
  const terms = page.getByRole('group', { name: 'Từ tiếng Anh' })
  const definitions = page.getByRole('group', { name: 'Nghĩa tiếng Việt' })
  for (const [term, definition] of definitionsByTerm) {
    const termButton = terms.getByRole('button', { name: term, exact: true })
    await termButton.focus()
    await page.keyboard.press('Enter')
    await definitions.getByRole('button', { name: definition, exact: true }).focus()
    await page.keyboard.press('Enter')
    await expect(terms.getByRole('button', { name: term, exact: true })).toHaveCount(0)
  }
  await expect(page.getByRole('button', { name: /Vòng tiếp theo/ })).toBeVisible()
})

test('searches the selected level and downloads its rich UTF-8 CSV', async ({ page }) => {
  await page.goto('/vocabulary?level=a1&q=umbrella')
  await expect(page.getByText('1 kết quả')).toBeVisible()
  await expect(page.getByText('umbrella', { exact: true })).toBeVisible()
  await expect(page.getByLabel('Cấp độ').getByRole('option', { name: 'B1' })).toHaveText('B1')
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Tải CSV' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe('a1-vocabulary.csv')
  const content = await (await download.createReadStream()).toArray()
  expect(Buffer.concat(content).toString('utf8')).toContain('Term,Definition,Part of speech,Pattern,Examples,Phonetic')
})

test('keeps all study modes usable at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  for (const mode of ['flashcards', 'multiple-choice', 'writing', 'matching']) {
    await page.goto(`${levelPath}/study/${mode}`)
    await expect(page.getByRole('navigation', { name: 'Chế độ học' }).getByRole('link')).toHaveCount(4)
    expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth), mode).toBe(false)
  }
})

test('opens the mobile menu into focus and restores focus on Escape', async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.includes('mobile'))
  await page.goto('/')
  const trigger = page.getByRole('button', { name: 'Mở menu' })
  await trigger.click()
  await expect(page.getByRole('navigation', { name: 'Điều hướng trên thiết bị di động' }).getByRole('link', { name: 'Cấp độ' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
})

test('requires confirmation before resetting level progress', async ({ page }) => {
  await page.goto(flashcardPath)
  await page.getByRole('button', { name: 'Đã biết' }).click()
  await page.goto(levelPath)
  const trigger = page.getByRole('button', { name: 'Đặt lại cấp độ' })
  await trigger.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.getByRole('button', { name: 'Giữ nguyên' }).click()
  await expect(trigger).toBeFocused()
  await trigger.click()
  await page.getByRole('button', { name: 'Đặt lại cấp độ', exact: true }).last().click()
  await expect(page.getByText('0/890 · 0%')).toBeVisible()
})

test('has no axe findings on representative level surfaces', async ({ page }) => {
  test.setTimeout(90_000)
  const routes = ['/levels', levelPath, flashcardPath, `${levelPath}/study/multiple-choice`, `${levelPath}/study/writing`, `${levelPath}/study/matching`, '/vocabulary?level=a1', '/levels/a1/progress']
  for (const route of routes) {
    await page.goto(route)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    expect((await new AxeBuilder({ page }).analyze()).violations, route).toEqual([])
  }
})

test('moves focus to the main heading on direct and asynchronous routes', async ({ page }) => {
  for (const route of [levelPath, flashcardPath, '/levels/a1/progress', '/not-a-route']) {
    await page.goto(route)
    const heading = page.getByRole('heading', { level: 1 })
    await expect(heading).toBeVisible()
    await expect(heading).toBeFocused()
  }
})

test('shows catalog recovery UI when the active CSV cannot load', async ({ page }) => {
  await page.route('**/vocabulary/a1.csv', (route) => route.abort())
  for (const route of [levelPath, flashcardPath, '/levels/a1/review', '/vocabulary?level=a1', '/levels/a1/progress']) {
    await page.goto(route)
    await expect(page.locator('.empty-state h1')).toHaveText('Không thể tải từ vựng')
    expect((await new AxeBuilder({ page }).analyze()).violations, route).toEqual([])
  }
})
