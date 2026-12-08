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
} from './constants'
export type { TFieldlineCommandName, TFieldlineEventName } from './constants'
export { groupChips, chipHaystack, chipMatches, filterChips } from './filter'
export type { IChipGroup } from './filter'
export { FieldlineHistory } from './history'
export {
  caretEnd,
  chipSegment,
  cloneSegments,
  countChips,
  createInstanceId,
  hasChipId,
  insertSegment,
  insertText,
  mergeText,
  moveChip,
  passedDragThreshold,
  removeChip,
  valueKey,
} from './segments'
export { defaultSerializeChip, parseTemplate, segmentsToTemplate, segmentsToText } from './template'
export { matchTrigger, rawIndexForStripped } from './trigger'
export type {
  ICaret,
  IChipSegment,
  IChipSpec,
  IDragPayload,
  IFieldValue,
  ISerializeChip,
  ITextSegment,
  ITriggerMatch,
  TFieldMode,
  TRejectReason,
  TSegment,
} from './types'
