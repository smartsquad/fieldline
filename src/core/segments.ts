import { EMoveMarker } from './constants'
import type { ICaret, IChipSegment, IChipSpec, TSegment } from './types'

let instanceCounter = 0

export function createInstanceId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  instanceCounter += 1
  return `tagging-${instanceCounter}`
}

export function chipSegment(spec: IChipSpec, instanceId = createInstanceId()): IChipSegment {
  const segment: IChipSegment = {
    type: 'chip',
    instanceId,
    id: spec.id,
    label: spec.label,
    removable: spec.removable !== false,
    draggable: spec.draggable !== false,
  }
  if (spec.data && Object.keys(spec.data).length > 0) {
    segment.data = { ...spec.data }
  }
  return segment
}

export function cloneSegments(segments: readonly TSegment[]): TSegment[] {
  return segments.map((segment) => {
    if (segment.type === 'text') {
      return { type: 'text', value: segment.value }
    }
    return chipSegment(segment, segment.instanceId)
  })
}

export function valueKey(segments: readonly TSegment[]): string {
  return segments
    .map((segment) => {
      if (segment.type === 'text') {
        return `t:${segment.value}`
      }
      const data = segment.data ? JSON.stringify(segment.data) : ''
      return `c:${segment.instanceId}:${segment.id}:${segment.label}:${segment.removable}:${segment.draggable}:${data}`
    })
    .join('\n')
}

export function mergeText(raw: readonly TSegment[]): TSegment[] {
  const merged: TSegment[] = []
  for (const segment of raw) {
    if (segment.type === 'text' && segment.value === '') {
      continue
    }
    const previous = merged[merged.length - 1]
    if (segment.type === 'text' && previous?.type === 'text') {
      previous.value += segment.value
      continue
    }
    merged.push(segment.type === 'text' ? { type: 'text', value: segment.value } : chipSegment(segment, segment.instanceId))
  }
  return merged
}

export function caretEnd(segments: readonly TSegment[]): ICaret {
  return { segment: segments.length, offset: 0 }
}

export function clampCaret(segments: readonly TSegment[], caret: ICaret): ICaret {
  if (caret.segment >= segments.length) {
    return caretEnd(segments)
  }
  if (caret.segment < 0) {
    return { segment: 0, offset: 0 }
  }
  const segment = segments[caret.segment]
  if (!segment) {
    return caretEnd(segments)
  }
  if (segment.type === 'chip') {
    return { segment: caret.segment, offset: caret.offset <= 0 ? 0 : 1 }
  }
  const offset = Math.max(0, Math.min(caret.offset, segment.value.length))
  return { segment: caret.segment, offset }
}

/**
 * Insert `chip` at `at`.
 * The caret is read against `segments` as they are now, chip included in the count only after insertion.
 */
export function insertSegment(segments: readonly TSegment[], chip: IChipSegment, at: ICaret): TSegment[] {
  const next = cloneSegments(segments)
  const point = clampCaret(next, at)
  if (point.segment >= next.length) {
    next.push(chip)
    return mergeText(next)
  }
  const current = next[point.segment]
  if (!current || current.type === 'chip') {
    const index = !current || point.offset <= 0 ? point.segment : point.segment + 1
    next.splice(index, 0, chip)
    return mergeText(next)
  }
  const before = current.value.slice(0, point.offset)
  const after = current.value.slice(point.offset)
  const replacement: TSegment[] = []
  if (before) {
    replacement.push({ type: 'text', value: before })
  }
  replacement.push(chip)
  if (after) {
    replacement.push({ type: 'text', value: after })
  }
  next.splice(point.segment, 1, ...replacement)
  return mergeText(next)
}

export function insertText(segments: readonly TSegment[], text: string, at: ICaret): TSegment[] {
  if (text === '') {
    return cloneSegments(segments)
  }
  const next = cloneSegments(segments)
  const point = clampCaret(next, at)
  if (point.segment >= next.length) {
    next.push({ type: 'text', value: text })
    return mergeText(next)
  }
  const current = next[point.segment]
  if (!current || current.type === 'chip') {
    const index = !current || point.offset <= 0 ? point.segment : point.segment + 1
    next.splice(index, 0, { type: 'text', value: text })
    return mergeText(next)
  }
  current.value = current.value.slice(0, point.offset) + text + current.value.slice(point.offset)
  return mergeText(next)
}

export function removeChip(segments: readonly TSegment[], instanceId: string): TSegment[] {
  return mergeText(cloneSegments(segments).filter((segment) => segment.type === 'text' || segment.instanceId !== instanceId))
}

/**
 * `to` is a caret in the draft that still contains the chip.
 * A private marker holds that point while the chip is lifted, then the chip replaces the marker.
 */
export function moveChip(segments: readonly TSegment[], instanceId: string, to: ICaret): TSegment[] {
  const index = segments.findIndex((segment) => segment.type === 'chip' && segment.instanceId === instanceId)
  const chip = segments[index]
  if (!chip || chip.type !== 'chip') {
    return cloneSegments(segments)
  }
  const marked = insertText(segments, EMoveMarker, to)
  const lifted = removeChip(marked, instanceId)
  return replaceMarker(lifted, chip)
}

function replaceMarker(segments: readonly TSegment[], chip: IChipSegment): TSegment[] {
  const next: TSegment[] = []
  for (const segment of segments) {
    if (segment.type === 'text' && segment.value.includes(EMoveMarker)) {
      const parts = segment.value.split(EMoveMarker)
      parts.forEach((part, partIndex) => {
        if (part) {
          next.push({ type: 'text', value: part })
        }
        if (partIndex < parts.length - 1) {
          next.push(chipSegment(chip, chip.instanceId))
        }
      })
      continue
    }
    next.push(segment)
  }
  return mergeText(next)
}

export function countChips(segments: readonly TSegment[]): number {
  return segments.filter((segment) => segment.type === 'chip').length
}

export function hasChipId(segments: readonly TSegment[], id: string): boolean {
  return segments.some((segment) => segment.type === 'chip' && segment.id === id)
}

export function passedDragThreshold(dx: number, dy: number, threshold: number): boolean {
  return dx * dx + dy * dy >= threshold * threshold
}
