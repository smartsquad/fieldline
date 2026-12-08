import { chipSegment } from './segments'
import type { IChipSpec, ISerializeChip, TSegment } from './types'

const EToken = /\{\{([^{}]+)\}\}/g

export function defaultSerializeChip(chip: { id: string }): string {
  return `{{${chip.id}}}`
}

export function segmentsToTemplate(segments: readonly TSegment[], serializeChip: ISerializeChip = defaultSerializeChip): string {
  return segments.map((segment) => (segment.type === 'text' ? segment.value : serializeChip(segment))).join('')
}

export function segmentsToText(segments: readonly TSegment[]): string {
  return segments.map((segment) => (segment.type === 'text' ? segment.value : segment.label)).join('')
}

/**
 * Split a template into text and chips.
 * A token is `{{id}}`. An id that is not in `chips` stays as text, token braces included.
 */
export function parseTemplate(template: string, chips: readonly IChipSpec[], serializeChip?: ISerializeChip): TSegment[] {
  if (serializeChip) {
    return parseWithSerializer(template, chips, serializeChip)
  }
  const segments: TSegment[] = []
  let cursor = 0
  for (const match of template.matchAll(EToken)) {
    const index = match.index ?? 0
    const id = match[1]?.trim() ?? ''
    if (index > cursor) {
      segments.push({ type: 'text', value: template.slice(cursor, index) })
    }
    const spec = chips.find((chip) => chip.id === id)
    if (spec && id) {
      segments.push(chipSegment(spec))
    } else {
      segments.push({ type: 'text', value: match[0] })
    }
    cursor = index + match[0].length
  }
  if (cursor < template.length) {
    segments.push({ type: 'text', value: template.slice(cursor) })
  }
  return mergeAdjacent(segments)
}

/**
 * When a custom serializer is in use, match the longest chip token at each index.
 * Tokens that contain another chip's token as a prefix still win when they are longer.
 */
function parseWithSerializer(template: string, chips: readonly IChipSpec[], serializeChip: ISerializeChip): TSegment[] {
  const tokens = chips
    .map((spec) => ({ spec, token: serializeChip(chipSegment(spec, 'parse')) }))
    .filter((entry) => entry.token.length > 0)
    .sort((a, b) => b.token.length - a.token.length)
  const segments: TSegment[] = []
  let cursor = 0
  while (cursor < template.length) {
    const rest = template.slice(cursor)
    const found = tokens.find((entry) => rest.startsWith(entry.token))
    if (!found) {
      const next = nextTokenIndex(rest, tokens.map((entry) => entry.token))
      const end = next === -1 ? template.length : cursor + next
      segments.push({ type: 'text', value: template.slice(cursor, end) })
      cursor = end
      continue
    }
    segments.push(chipSegment(found.spec))
    cursor += found.token.length
  }
  return mergeAdjacent(segments)
}

function nextTokenIndex(value: string, tokens: readonly string[]): number {
  let best = -1
  for (const token of tokens) {
    const index = value.indexOf(token)
    if (index >= 0 && (best === -1 || index < best)) {
      best = index
    }
  }
  return best
}

function mergeAdjacent(segments: readonly TSegment[]): TSegment[] {
  const merged: TSegment[] = []
  for (const segment of segments) {
    const previous = merged[merged.length - 1]
    if (segment.type === 'text' && previous?.type === 'text') {
      previous.value += segment.value
      continue
    }
    if (segment.type === 'text' && segment.value === '') {
      continue
    }
    merged.push(segment)
  }
  return merged
}
