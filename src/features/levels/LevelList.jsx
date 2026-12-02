import { CEFR_LEVELS } from '../../config/catalog.js'
import { LevelCard } from './LevelCard.jsx'

export function LevelList() {
  return <div className="topic-grid">{CEFR_LEVELS.map((level, index) => <LevelCard index={index} key={level.id} level={level} />)}</div>
}
