export {
  ECaretProbe,
  EChipElementName,
  EDefaultTrigger,
  EDragMime,
  EDragThresholdPx,
  EFieldElementName,
  ETaggingInputCommand,
  ETaggingInputEvent,
  EHistoryLimit,
  EMenuElementName,
  EMoveMarker,
  ERejectReason,
  EZeroWidthSpace,
  type TTaggingInputCommandName,
  type TTaggingInputEventName,
} from './constants'
export {
  chipHaystack,
  chipMatches,
  filterChips,
  groupChips,
  type IChipGroup,
} from './filter'
export { TaggingInputHistory } from './history'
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
