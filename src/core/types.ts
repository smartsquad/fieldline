/**
 * Plain data for a Tagging Input draft.
 * The contenteditable tree is the source of truth while someone is typing.
 * These values are the snapshot a binding may hold. They contain no DOM nodes.
 */

export type TFieldMode = 'input' | 'textarea'

/** A catalog chip. `id` names the kind of token, not one placed instance. */
export interface IChipSpec {
  id: string
  label: string
  /** Heading in the menu. Chips with no group stay in one list. */
  group?: string
  /** Extra words the menu matches, besides the label and the id. */
  keywords?: readonly string[]
  description?: string
  /** String pairs stored with the chip. Drag payload and templates can carry them. */
  data?: Readonly<Record<string, string>>
  /** When false, the chip has no remove button. A command can still remove it. */
  removable?: boolean
  /** When false, pointer and native drags ignore the chip. */
  draggable?: boolean
  /** Left out of the menu. A command can still insert it. */
  disabled?: boolean
}

export interface ITextSegment {
  type: 'text'
  value: string
}

export interface IChipSegment {
  type: 'chip'
  instanceId: string
  id: string
  label: string
  data?: Readonly<Record<string, string>>
  removable: boolean
  draggable: boolean
}

export type TSegment = ITextSegment | IChipSegment

/**
 * A point in the segment list.
 * In a text segment, `offset` is a character index.
 * On a chip, `0` is before the chip and `1` is after it.
 * `segment === segments.length` is the end of the draft.
 */
export interface ICaret {
  segment: number
  offset: number
}

export interface IFieldValue {
  segments: readonly TSegment[]
  /** Chips written as tokens, default `{{id}}`. */
  template: string
  /** Chips written as their labels. */
  text: string
}

export interface ITriggerMatch {
  trigger: string
  query: string
  /** Index in the stripped text before the caret. */
  start: number
  end: number
}

export interface IDragPayload {
  id: string
  label: string
  instanceId?: string
  data?: Readonly<Record<string, string>>
  source: 'palette' | 'field'
  removable?: boolean
  draggable?: boolean
}

export type TRejectReason =
  | 'max-chips'
  | 'duplicate'
  | 'readonly'
  | 'disabled'
  | 'unknown-command'
  | 'unknown-chip'
  | 'cancelled'

export interface ISerializeChip {
  (chip: IChipSegment): string
}
