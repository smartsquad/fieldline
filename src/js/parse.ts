import type { ICaret, IChipSpec, IDragPayload, TSegment } from '../core/types'

export function asCaret(value: unknown): ICaret | undefined {
  if (!value || typeof value !== 'object') {
    return undefined
  }
  const record = value as ICaret
  if (typeof record.segment !== 'number' || typeof record.offset !== 'number') {
    return undefined
  }
  return record
}

export function asChip(value: unknown): IChipSpec | null {
  if (!value || typeof value !== 'object') {
    return null
  }
  const record = value as IChipSpec
  if (typeof record.id !== 'string' || typeof record.label !== 'string') {
    return null
  }
  return record
}

export function asChipList(value: unknown): IChipSpec[] {
  if (!Array.isArray(value)) {
    return []
  }
  return value.map(asChip).filter((chip): chip is IChipSpec => chip !== null)
}

export function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object') {
    return null
  }
  return value as Record<string, unknown>
}

export function asSegments(value: unknown): TSegment[] {
  if (!Array.isArray(value)) {
    return []
  }
  return value.filter((segment): segment is TSegment => {
    if (!segment || typeof segment !== 'object') {
      return false
    }
    const record = segment as TSegment
    return record.type === 'text' || record.type === 'chip'
  })
}

export function parseChipsAttribute(raw: string): IChipSpec[] {
  try {
    const parsed = JSON.parse(raw) as unknown
    return asChipList(parsed)
  } catch {
    return []
  }
}

export function payloadToSpec(payload: IDragPayload): IChipSpec {
  const spec: IChipSpec = {
    id: payload.id,
    label: payload.label,
  }
  if (payload.data) {
    spec.data = payload.data
  }
  if (payload.removable === false) {
    spec.removable = false
  }
  if (payload.draggable === false) {
    spec.draggable = false
  }
  return spec
}
