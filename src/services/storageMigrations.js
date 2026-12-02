export const PROGRESS_VERSION = 4

const studyModes = ['flashcards', 'multiple-choice', 'writing', 'matching']

const migrations = new Map([
  [0, (value) => ({
    version: 1,
    learnedIds: value.learnedIds ?? value.learned ?? [],
    reviewIds: value.reviewIds ?? value.review ?? [],
    lastSession: value.lastSession ?? null,
    settings: value.settings ?? { studyOrder: 'original' },
  })],
  [1, (value) => ({ ...value, version: 2 })],
  [2, (value) => {
    const { studyOrder: legacyOrder, ...otherSettings } = value.settings ?? {}
    return {
      ...value,
      version: 3,
      settings: {
        ...otherSettings,
        studyOrderByMode: Object.fromEntries(studyModes.map((mode) => [
          mode,
          mode === 'flashcards' && legacyOrder ? legacyOrder : 'original',
        ])),
      },
    }
  }],
  [3, (value) => ({
    ...value,
    version: 4,
    learnedIds: [],
    reviewIds: [],
    lastSession: null,
  })],
])

export function migrateProgress(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  if (value.version === PROGRESS_VERSION) return value
  if (!Number.isInteger(value.version) || value.version > PROGRESS_VERSION) return null

  let current = value
  while (current.version < PROGRESS_VERSION) {
    const migrate = migrations.get(current.version)
    if (!migrate) return null
    current = migrate(current)
  }
  return current
}
