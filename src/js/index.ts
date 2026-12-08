import { defineFieldlineElements } from './elements'

export { defineFieldlineElements } from './elements'
export { FieldChipElement } from './field-chip'
export { FieldLineElement } from './field-line'
export type { IFieldlineOptions } from './field-line'
export { FieldMenuElement } from './field-menu'
export { mountFieldline } from './mount'
export type { IFieldlineHandle } from './mount'
export {
  createDefaultChipView,
  createDefaultGhost,
  createDefaultMenuEmpty,
  createDefaultMenuItem,
  defineChipRenderer,
  defineMenuItemRenderer,
  fieldlineClass,
  writeChipDataset,
} from './view'
export type { IChipViewApi, IMenuItemApi, TChipRenderer, TGhostRenderer, TMenuEmptyRenderer, TMenuItemRenderer } from './view'
export {
  ECaretProbe,
  EChipElementName,
  EDefaultTrigger,
  EDragMime,
  EDragThresholdPx,
  EFieldElementName,
  EFieldlineCommand,
  EFieldlineEvent,
  EHistoryLimit,
  EMenuElementName,
  EMoveMarker,
  ERejectReason,
  EZeroWidthSpace,
  FieldlineHistory,
  caretEnd,
  chipHaystack,
  chipMatches,
  chipSegment,
  cloneSegments,
  countChips,
  createInstanceId,
  defaultSerializeChip,
  filterChips,
  groupChips,
  hasChipId,
  insertSegment,
  insertText,
  matchTrigger,
  mergeText,
  moveChip,
  parseTemplate,
  passedDragThreshold,
  rawIndexForStripped,
  removeChip,
  segmentsToTemplate,
  segmentsToText,
  valueKey,
} from '../core'
export type {
  ICaret,
  IChipGroup,
  IChipSegment,
  IChipSpec,
  IDragPayload,
  IFieldValue,
  ISerializeChip,
  ITextSegment,
  ITriggerMatch,
  TFieldMode,
  TFieldlineCommandName,
  TFieldlineEventName,
  TRejectReason,
  TSegment,
} from '../core'

if (typeof document !== 'undefined') {
  defineFieldlineElements()
}
