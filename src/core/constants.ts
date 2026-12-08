export const EDefaultTrigger = '@'

export const EDragThresholdPx = 6

export const EDragMime = 'application/x-fieldline+json'

export const EFieldElementName = 'field-line'

export const EChipElementName = 'field-chip'

export const EMenuElementName = 'field-menu'

export const EHistoryLimit = 100

/** Private marker used while a chip moves, so the destination survives the removal. */
export const EMoveMarker = '\uE000'

/** Private probe inserted to read the caret, then removed before anyone sees it. */
export const ECaretProbe = '\uE001'

export const EZeroWidthSpace = '\u200B'

export const EFieldlineEvent = {
  ready: 'fieldline-ready',
  input: 'fieldline-input',
  change: 'fieldline-change',
  focus: 'fieldline-focus',
  blur: 'fieldline-blur',
  paste: 'fieldline-paste',
  beforeChipInsert: 'fieldline-before-chip-insert',
  chipInsert: 'fieldline-chip-insert',
  beforeChipRemove: 'fieldline-before-chip-remove',
  chipRemove: 'fieldline-chip-remove',
  beforeChipMove: 'fieldline-before-chip-move',
  chipMove: 'fieldline-chip-move',
  dragStart: 'fieldline-drag-start',
  dragEnd: 'fieldline-drag-end',
  dragCancel: 'fieldline-drag-cancel',
  beforeMenuOpen: 'fieldline-before-menu-open',
  menuOpen: 'fieldline-menu-open',
  menuQuery: 'fieldline-menu-query',
  menuHighlight: 'fieldline-menu-highlight',
  beforeMenuSelect: 'fieldline-before-menu-select',
  menuSelect: 'fieldline-menu-select',
  menuClose: 'fieldline-menu-close',
  trigger: 'fieldline-trigger',
  reject: 'fieldline-reject',
  command: 'fieldline-command',
} as const

export type TFieldlineEventName = (typeof EFieldlineEvent)[keyof typeof EFieldlineEvent]

export const EFieldlineCommand = {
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

export type TFieldlineCommandName = (typeof EFieldlineCommand)[keyof typeof EFieldlineCommand]

export const ERejectReason = {
  maxChips: 'max-chips',
  duplicate: 'duplicate',
  readonly: 'readonly',
  disabled: 'disabled',
  unknownCommand: 'unknown-command',
  unknownChip: 'unknown-chip',
  cancelled: 'cancelled',
} as const
