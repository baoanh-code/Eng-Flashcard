import { normalizeAnswer } from '../../utils/normalizeAnswer.js'
import { shuffleArray } from '../../utils/shuffleArray.js'

export function createQuestion(record, topicRecords, levelRecords = topicRecords, random = Math.random, context = {}) {
  const correctDefinition = normalizeAnswer(record.definition)
  const correctTerm = normalizeAnswer(record.term)
  const definitions = new Set([correctDefinition])
  const ids = new Set([record.id])
  const candidates = []

  for (const candidate of levelRecords?.length ? levelRecords : topicRecords) {
    const definition = normalizeAnswer(candidate.definition)
    const term = normalizeAnswer(candidate.term)
    if (!definition || ids.has(candidate.id) || definitions.has(definition)) continue
    if (correctTerm && term === correctTerm) continue
    ids.add(candidate.id)
    definitions.add(definition)
    candidates.push(candidate)
  }

  const recent = new Set(context.recentDistractorIds ?? [])
  const previous = new Set(context.previousOptionIds ?? [])
  const usage = context.distractorUsage ?? {}
  const ranked = shuffleArray(candidates, random).sort((left, right) => {
    const previousDifference = Number(previous.has(left.id)) - Number(previous.has(right.id))
    if (previousDifference) return previousDifference
    const recentDifference = Number(recent.has(left.id)) - Number(recent.has(right.id))
    if (recentDifference) return recentDifference
    return (usage[left.id] ?? 0) - (usage[right.id] ?? 0)
  })
  const distractors = ranked.slice(0, 3)
  return {
    record,
    distractorIds: distractors.map((candidate) => candidate.id),
    options: shuffleArray([record, ...distractors], random),
  }
}
