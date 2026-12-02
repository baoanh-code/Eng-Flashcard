export const DEFAULT_LEVEL_ID = 'a1'
export const DEFAULT_LEVEL_LABEL = 'A1'

export const CEFR_LEVELS = Object.freeze([
  { id: 'a1', label: 'A1', description: 'Từ vựng nền tảng cho giao tiếp hằng ngày.' },
  { id: 'a2', label: 'A2', description: 'Từ vựng sơ cấp mở rộng.' },
  { id: 'b1', label: 'B1', description: 'Từ vựng trung cấp.' },
  { id: 'b2', label: 'B2', description: 'Từ vựng trung cấp cao.' },
])

export const CEFR_LEVEL_IDS = Object.freeze(CEFR_LEVELS.map((level) => level.id))

export function getLevelDefinition(levelId) {
  return CEFR_LEVELS.find((level) => level.id === String(levelId).toLowerCase()) ?? null
}
