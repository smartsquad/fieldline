/** Private probe inserted to read the caret, then removed before anyone sees it. */
export const ECaretProbe = '\uE001'

export const EChipElementName = 'tagging-chip'

export const EDefaultTrigger = '@'

export const EDragMime = 'application/x-tagging-input+json'

export const EDragThresholdPx = 6

export const EFieldElementName = 'tagging-input'

export const ETaggingInputCommand = {
  focus: 'focus',
  blur: 'blur',
  getValue: 'getValue',
  setValue: 'setValue',
  loadTemplate: 'loadTemplate',
  insertChip: 'insertChip',
  removeChip: 'removeChip',
  moveChip: 'moveChip',
  insertText: 'insertText',
  deleteSelection: 'deleteSelection',
  openMenu: 'openMenu',
  closeMenu: 'closeMenu',
  moveMenu: 'moveMenu',
  selectSuggestion: 'selectSuggestion',
  setMenuItems: 'setMenuItems',
  setChips: 'setChips',
  setTrigger: 'setTrigger',
  setMode: 'setMode',
  setPlaceholder: 'setPlaceholder',
  clear: 'clear',
  undo: 'undo',
  redo: 'redo',
  selectAll: 'selectAll',
} as const

export type TTaggingInputCommandName = (typeof ETaggingInputCommand)[keyof typeof ETaggingInputCommand]

export const ETaggingInputEvent = {
  ready: 'tagging-input-ready',
  input: 'tagging-input-input',
  change: 'tagging-input-change',
  focus: 'tagging-input-focus',
  blur: 'tagging-input-blur',
  paste: 'tagging-input-paste',
  beforeChipInsert: 'tagging-input-before-chip-insert',
  chipInsert: 'tagging-input-chip-insert',
  beforeChipRemove: 'tagging-input-before-chip-remove',
  chipRemove: 'tagging-input-chip-remove',
  beforeChipMove: 'tagging-input-before-chip-move',
  chipMove: 'tagging-input-chip-move',
  dragStart: 'tagging-input-drag-start',
  dragEnd: 'tagging-input-drag-end',
  dragCancel: 'tagging-input-drag-cancel',
  beforeMenuOpen: 'tagging-input-before-menu-open',
  menuOpen: 'tagging-input-menu-open',
  menuQuery: 'tagging-input-menu-query',
  menuHighlight: 'tagging-input-menu-highlight',
  beforeMenuSelect: 'tagging-input-before-menu-select',
  menuSelect: 'tagging-input-menu-select',
  menuClose: 'tagging-input-menu-close',
  trigger: 'tagging-input-trigger',
  reject: 'tagging-input-reject',
  command: 'tagging-input-command',
} as const

export type TTaggingInputEventName = (typeof ETaggingInputEvent)[keyof typeof ETaggingInputEvent]

export const EHistoryLimit = 100

export const EMenuElementName = 'tagging-menu'

/** Private marker used while a chip moves, so the destination survives the removal. */
export const EMoveMarker = '\uE000'

export const ERejectReason = {
  maxChips: 'max-chips',
  duplicate: 'duplicate',
  readonly: 'readonly',
  disabled: 'disabled',
  unknownCommand: 'unknown-command',
  unknownChip: 'unknown-chip',
  cancelled: 'cancelled',
} as const

export const EZeroWidthSpace = '\u200B'
