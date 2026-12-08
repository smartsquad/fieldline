import type { IChipSpec } from './types'

export interface IChipGroup {
  group: string
  items: IChipSpec[]
}

export function chipHaystack(spec: IChipSpec): string {
  return [spec.label, spec.id, spec.group ?? '', spec.description ?? '', ...(spec.keywords ?? [])]
    .join('\n')
    .toLocaleLowerCase()
}

export function chipMatches(spec: IChipSpec, query: string): boolean {
  if (spec.disabled) {
    return false
  }
  const needle = query.trim().toLocaleLowerCase()
  if (!needle) {
    return true
  }
  return chipHaystack(spec).includes(needle)
}

export function filterChips(chips: readonly IChipSpec[], query: string): IChipSpec[] {
  return chips.filter((spec) => chipMatches(spec, query))
}

/** Groups follow first-seen order. Chips with no group share the empty group, and that group leads. */
export function groupChips(chips: readonly IChipSpec[]): IChipGroup[] {
  const order: string[] = []
  const buckets = new Map<string, IChipSpec[]>()
  for (const spec of chips) {
    const group = spec.group ?? ''
    const bucket = buckets.get(group)
    if (bucket) {
      bucket.push(spec)
      continue
    }
    buckets.set(group, [spec])
    order.push(group)
  }
  const names = order.filter((group) => group !== '')
  if (order.includes('')) {
    names.unshift('')
  }
  return names.map((group) => ({ group, items: buckets.get(group) ?? [] }))
}
