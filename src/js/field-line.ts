import {
  ECaretProbe,
  EDefaultTrigger,
  EDragMime,
  EFieldlineCommand,
  EFieldlineEvent,
  ERejectReason,
  EZeroWidthSpace,
} from '../core/constants'
import { filterChips } from '../core/filter'
import { FieldlineHistory } from '../core/history'
import {
  caretEnd,
  chipSegment,
  countChips,
  createInstanceId,
  hasChipId,
  insertSegment,
  insertText,
  moveChip,
  valueKey,
} from '../core/segments'
import { defaultSerializeChip, parseTemplate, segmentsToTemplate, segmentsToText } from '../core/template'
import { matchTrigger, rawIndexForStripped } from '../core/trigger'
import type {
  ICaret,
  IChipSegment,
  IChipSpec,
  IDragPayload,
  IFieldValue,
  ISerializeChip,
  TFieldMode,
  TRejectReason,
  TSegment,
} from '../core/types'
import { setActiveField } from './active'
import {
  chipBesideCaret,
  endRange,
  findChip,
  insertChipNode,
  placeCaretAfter,
  placeCaretAtEnd,
  rangeFromPoint,
  removeChipNode,
  renderSegments,
  segmentFromChip,
  selectionRange,
  serializeEditor,
} from './dom'
import { readDragPayload } from './drag'
import type { FieldChipElement } from './field-chip'
import type { FieldMenuElement } from './field-menu'
import { ensureFieldlineStyles } from './style'
import {
  createDefaultChipView,
  createDefaultGhost,
  type TChipRenderer,
  type TGhostRenderer,
  type TMenuEmptyRenderer,
  type TMenuItemRenderer,
} from './view'

export interface IFieldlineOptions {
  chips?: readonly IChipSpec[]
  value?: readonly TSegment[]
  template?: string
  mode?: TFieldMode
  trigger?: string
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  maxChips?: number | null
  allowDuplicates?: boolean
  pasteTokens?: boolean
  serializeChip?: ISerializeChip
  renderChip?: TChipRenderer
  renderMenuItem?: TMenuItemRenderer
  renderMenuEmpty?: TMenuEmptyRenderer
  renderGhost?: TGhostRenderer
}

interface ICommandDetail {
  command: string
  args?: readonly unknown[]
  result?: unknown
  internal?: boolean
}

interface IWriteOptions {
  history?: boolean
  caretInstanceId?: string
  emit?: boolean
}

export class FieldLineElement extends HTMLElement {
  static formAssociated = true

  static get observedAttributes(): string[] {
    return ['mode', 'trigger', 'placeholder', 'disabled', 'readonly', 'chips', 'value']
  }

  readonly editor: HTMLDivElement

  readonly menu: FieldMenuElement

  private readonly history = new FieldlineHistory()

  private readonly internals: ElementInternals | null

  private catalog: IChipSpec[] = []

  private menuOverride: IChipSpec[] | null = null

  private previous: TSegment[] = []

  private triggerRange: Range | null = null

  private modeValue: TFieldMode = 'textarea'

  private triggerValue = EDefaultTrigger

  private placeholderValue = ''

  private maxChips: number | null = null

  private allowDuplicates = true

  private pasteTokens = true

  private customSerializer = false

  private serializeChip: ISerializeChip = defaultSerializeChip

  private renderChip: TChipRenderer | undefined

  private renderGhostView: TGhostRenderer = createDefaultGhost

  private writing = false

  private composing = false

  private bound = false

  private handlingCommand = false

  private outsidePointer: ((event: PointerEvent) => void) | null = null

  constructor() {
    super()
    this.internals = 'attachInternals' in this ? this.attachInternals() : null
    this.editor = document.createElement('div')
    this.editor.className = 'fl-editor'
    this.editor.contentEditable = 'true'
    this.editor.spellcheck = false
    this.editor.setAttribute('role', 'textbox')
    this.editor.setAttribute('aria-multiline', 'true')
    this.editor.setAttribute('aria-autocomplete', 'list')
    this.editor.setAttribute('aria-expanded', 'false')
    this.menu = document.createElement('field-menu') as FieldMenuElement
    this.menu.id = `fl-menu-${createInstanceId()}`
    this.editor.setAttribute('aria-controls', this.menu.id)
  }

  get ghostRenderer(): TGhostRenderer {
    return this.renderGhostView
  }

  get mode(): TFieldMode {
    return this.modeValue
  }

  set mode(value: TFieldMode) {
    this.setMode(value)
  }

  get trigger(): string {
    return this.triggerValue
  }

  set trigger(value: string) {
    this.setTrigger(value)
  }

  get chips(): readonly IChipSpec[] {
    return this.catalog
  }

  set chips(value: readonly IChipSpec[]) {
    this.setChips(value)
  }

  get placeholder(): string {
    return this.placeholderValue
  }

  set placeholder(value: string) {
    this.setPlaceholder(value)
  }

  connectedCallback(): void {
    ensureFieldlineStyles()
    const preset = [...this.childNodes].filter((node) => node !== this.editor && node !== this.menu)
    this.append(this.editor, this.menu)
    for (const node of preset) {
      this.editor.append(node)
    }
    if (!this.bound) {
      this.bound = true
      this.bind()
    }
    this.readAttributes()
    if (serializeEditor(this.editor).length === 0 && this.getAttribute('value')) {
      this.loadTemplate(this.getAttribute('value') ?? '', { history: false, emit: false })
    }
    this.previous = this.read()
    this.sync()
    this.menu.setHandlers((spec) => {
      this.selectSuggestion(spec.id)
    })
    if (!this.hasAttribute('ready')) {
      this.setAttribute('ready', '')
      this.emit(EFieldlineEvent.ready, { value: this.getValue() })
    }
  }

  attributeChangedCallback(name: string, _previous: string | null, next: string | null): void {
    if (!this.bound) {
      return
    }
    if (name === 'mode') {
      this.applyMode(next === 'input' ? 'input' : 'textarea')
    } else if (name === 'trigger' && next !== null) {
      this.triggerValue = next
    } else if (name === 'placeholder') {
      this.placeholderValue = next ?? ''
      this.syncEmpty()
    } else if (name === 'disabled' || name === 'readonly') {
      this.syncEditable()
    } else if (name === 'chips' && next) {
      this.catalog = parseChipsAttribute(next)
    } else if (name === 'value' && next !== null && document.activeElement !== this.editor) {
      if (next !== this.getValue().template) {
        this.loadTemplate(next, { history: false, emit: false })
      }
    }
  }

  configure(options: IFieldlineOptions): void {
    if (options.chips) {
      this.catalog = [...options.chips]
    }
    if (options.mode) {
      this.applyMode(options.mode)
    }
    if (options.trigger !== undefined) {
      this.triggerValue = options.trigger
      this.setAttribute('trigger', options.trigger)
    }
    if (options.placeholder !== undefined) {
      this.setPlaceholder(options.placeholder)
    }
    if (options.disabled !== undefined) {
      this.toggleAttribute('disabled', options.disabled)
    }
    if (options.readonly !== undefined) {
      this.toggleAttribute('readonly', options.readonly)
    }
    if (options.maxChips !== undefined) {
      this.maxChips = options.maxChips
    }
    if (options.allowDuplicates !== undefined) {
      this.allowDuplicates = options.allowDuplicates
    }
    if (options.pasteTokens !== undefined) {
      this.pasteTokens = options.pasteTokens
    }
    if (options.serializeChip) {
      this.serializeChip = options.serializeChip
      this.customSerializer = true
    }
    if (options.renderChip) {
      this.renderChip = options.renderChip
    }
    if (options.renderGhost) {
      this.renderGhostView = options.renderGhost
    }
    this.menu.setRenderers(options.renderMenuItem, options.renderMenuEmpty)
    this.syncEditable()
    if (options.value) {
      if (valueKey(options.value) !== valueKey(this.read())) {
        this.setValue(options.value, { history: false, emit: false })
      }
    } else if (options.template !== undefined && options.template !== this.getValue().template) {
      this.loadTemplate(options.template, { history: false, emit: false })
    }
  }

  command(name: string, ...args: unknown[]): unknown {
    const detail: ICommandDetail = { command: name, args, internal: true }
    const event = new CustomEvent<ICommandDetail>(EFieldlineEvent.command, {
      detail,
      bubbles: true,
      composed: true,
    })
    this.handlingCommand = true
    let result: unknown
    try {
      result = this.runCommand(name, args)
      detail.result = result
    } finally {
      this.handlingCommand = false
    }
    this.dispatchEvent(event)
    return result
  }

  getValue(): IFieldValue {
    const segments = this.read()
    return {
      segments,
      template: segmentsToTemplate(segments, this.serializeChip),
      text: segmentsToText(segments),
    }
  }

  setValue(segments: readonly TSegment[], options: IWriteOptions = {}): void {
    const previous = this.read()
    const changed = valueKey(previous) !== valueKey(segments)
    if (options.history !== false && changed) {
      this.history.push(previous)
    }
    this.writing = true
    renderSegments(this.editor, segments, (segment) => this.createChip(segment))
    this.writing = false
    if (options.caretInstanceId) {
      const chip = findChip(this.editor, options.caretInstanceId)
      if (chip) {
        placeCaretAfter(chip)
      }
    } else if (options.history !== false) {
      placeCaretAtEnd(this.editor)
    }
    this.previous = this.read()
    this.sync()
    if (options.emit !== false && changed) {
      this.emit(EFieldlineEvent.input, { value: this.getValue() })
    }
  }

  loadTemplate(template: string, options: IWriteOptions = {}): void {
    const parser = this.customSerializer ? this.serializeChip : undefined
    this.setValue(parseTemplate(template, this.catalog, parser), options)
  }

  insertChip(spec: IChipSpec, at?: ICaret): IChipSegment | null {
    if (!this.canEdit()) {
      return null
    }
    const current = this.read()
    if (!this.allowDuplicates && hasChipId(current, spec.id)) {
      this.reject(ERejectReason.duplicate)
      return null
    }
    if (this.maxChips !== null && countChips(current) >= this.maxChips) {
      this.reject(ERejectReason.maxChips)
      return null
    }
    const segment = chipSegment(spec)
    if (!this.request(EFieldlineEvent.beforeChipInsert, { chip: segment })) {
      this.reject(ERejectReason.cancelled)
      return null
    }
    const caret = at ?? this.currentCaret()
    const next = insertSegment(current, segment, caret)
    this.setValue(next, { history: true, caretInstanceId: segment.instanceId })
    this.editor.focus()
    const placed = findChip(this.editor, segment.instanceId)
    if (placed) {
      placeCaretAfter(placed)
    }
    this.emit(EFieldlineEvent.chipInsert, { chip: segment, value: this.getValue() })
    this.closeMenu()
    return segment
  }

  removeChip(instanceId: string): boolean {
    if (!this.canEdit()) {
      return false
    }
    const chip = findChip(this.editor, instanceId)
    if (!chip) {
      return false
    }
    const segment = segmentFromChip(chip)
    if (!this.request(EFieldlineEvent.beforeChipRemove, { chip: segment })) {
      this.reject(ERejectReason.cancelled)
      return false
    }
    const previous = this.read()
    this.history.push(previous)
    this.writing = true
    removeChipNode(chip)
    this.writing = false
    this.previous = this.read()
    this.sync()
    this.emit(EFieldlineEvent.input, { value: this.getValue() })
    this.emit(EFieldlineEvent.chipRemove, { chip: segment, value: this.getValue() })
    return true
  }

  moveChipTo(instanceId: string, to?: ICaret): boolean {
    if (!this.canEdit()) {
      return false
    }
    const current = this.read()
    const segment = current.find((item) => item.type === 'chip' && item.instanceId === instanceId)
    if (!segment || segment.type !== 'chip') {
      return false
    }
    if (!this.request(EFieldlineEvent.beforeChipMove, { chip: segment })) {
      this.reject(ERejectReason.cancelled)
      return false
    }
    const next = moveChip(current, instanceId, to ?? this.currentCaret())
    this.setValue(next, { history: true, caretInstanceId: instanceId })
    this.emit(EFieldlineEvent.chipMove, { chip: segment, value: this.getValue() })
    return true
  }

  insertTextValue(text: string, at?: ICaret): void {
    if (!this.canEdit() || text === '') {
      return
    }
    const prepared = this.modeValue === 'input' ? text.replace(/\r?\n/g, ' ') : text
    const current = this.read()
    const next = insertText(current, prepared, at ?? this.currentCaret())
    this.setValue(next, { history: true })
  }

  openMenu(query?: string): void {
    if (!this.canEdit()) {
      return
    }
    if (query === undefined) {
      this.captureTrigger()
      return
    }
    this.triggerRange = null
    this.menuOverride = null
    this.showMenu(query, true)
  }

  closeMenu(): void {
    if (!this.menu.opened) {
      return
    }
    this.menu.close()
    this.triggerRange = null
    this.menuOverride = null
    this.editor.setAttribute('aria-expanded', 'false')
    this.editor.removeAttribute('aria-activedescendant')
    this.unbindOutside()
    this.emit(EFieldlineEvent.menuClose, { value: this.getValue() })
  }

  selectSuggestion(id: string): IChipSegment | null {
    if (!this.canEdit()) {
      return null
    }
    const spec = this.visibleChips().find((chip) => chip.id === id) ?? this.catalog.find((chip) => chip.id === id)
    if (!spec || spec.disabled) {
      this.reject(ERejectReason.unknownChip)
      return null
    }
    const segment = chipSegment(spec)
    if (!this.request(EFieldlineEvent.beforeMenuSelect, { chip: segment, id })) {
      this.reject(ERejectReason.cancelled)
      return null
    }
    const current = this.read()
    if (!this.allowDuplicates && hasChipId(current, spec.id)) {
      this.reject(ERejectReason.duplicate)
      return null
    }
    if (this.maxChips !== null && countChips(current) >= this.maxChips) {
      this.reject(ERejectReason.maxChips)
      return null
    }
    if (!this.request(EFieldlineEvent.beforeChipInsert, { chip: segment })) {
      this.reject(ERejectReason.cancelled)
      return null
    }
    const range = this.triggerRange
    this.closeMenu()
    if (range && range.startContainer.isConnected) {
      const previous = this.read()
      this.history.push(previous)
      this.writing = true
      range.deleteContents()
      insertChipNode(this.editor, range, this.createChip(segment), null)
      this.writing = false
      this.previous = this.read()
      this.sync()
      this.emit(EFieldlineEvent.input, { value: this.getValue() })
    } else {
      const next = insertSegment(this.read(), segment, this.currentCaret())
      this.setValue(next, { history: true, caretInstanceId: segment.instanceId })
    }
    const placed = this.read().find((item) => item.type === 'chip' && item.instanceId === segment.instanceId) ?? segment
    this.emit(EFieldlineEvent.menuSelect, { chip: placed, id, value: this.getValue() })
    this.emit(EFieldlineEvent.chipInsert, { chip: placed, value: this.getValue() })
    this.editor.focus()
    return segment
  }

  setMenuItems(items: readonly IChipSpec[]): void {
    this.menuOverride = [...items]
    if (this.menu.opened) {
      this.menu.render(this.menuOverride, this.menu.query, 0)
      this.syncActiveDescendant()
    }
  }

  dropChip(payload: IDragPayload, x: number, y: number, source: HTMLElement | null): boolean {
    if (!this.canEdit()) {
      return false
    }
    const range = rangeFromPoint(x, y, this.editor) ?? selectionRange(this.editor) ?? endRange(this.editor)
    if (source && payload.instanceId && this.editor.contains(source)) {
      const segment = segmentFromChip(source)
      if (!segment.draggable) {
        return false
      }
      if (!this.request(EFieldlineEvent.beforeChipMove, { chip: segment })) {
        this.reject(ERejectReason.cancelled)
        return false
      }
      const previous = this.read()
      this.history.push(previous)
      this.writing = true
      insertChipNode(this.editor, range, source, source)
      this.writing = false
      this.previous = this.read()
      this.sync()
      this.emit(EFieldlineEvent.input, { value: this.getValue() })
      this.emit(EFieldlineEvent.chipMove, { chip: segment, value: this.getValue() })
      return true
    }
    return this.insertChipAtRange(payloadToSpec(payload), range)
  }

  private bind(): void {
    this.addEventListener(EFieldlineEvent.command, (event) => {
      if (this.handlingCommand) {
        return
      }
      const detail = (event as CustomEvent<ICommandDetail>).detail
      if (!detail || detail.internal || typeof detail.command !== 'string') {
        return
      }
      detail.result = this.runCommand(detail.command, detail.args ?? [])
    })
    this.editor.addEventListener('focus', () => {
      setActiveField(this)
      this.emit(EFieldlineEvent.focus, { value: this.getValue() })
    })
    this.editor.addEventListener('blur', () => {
      this.emit(EFieldlineEvent.blur, { value: this.getValue() })
      this.emit(EFieldlineEvent.change, { value: this.getValue() })
    })
    this.editor.addEventListener('input', () => this.onInput())
    this.editor.addEventListener('keydown', (event) => this.onKeyDown(event))
    this.editor.addEventListener('paste', (event) => this.onPaste(event))
    this.editor.addEventListener('beforeinput', (event) => {
      if (!this.editable()) {
        event.preventDefault()
        return
      }
      if (this.modeValue === 'input' && event.inputType === 'insertParagraph') {
        event.preventDefault()
      }
    })
    this.editor.addEventListener('compositionstart', () => {
      this.composing = true
      this.closeMenu()
    })
    this.editor.addEventListener('compositionend', () => {
      this.composing = false
      this.onInput()
    })
    this.editor.addEventListener('dragover', (event) => {
      if (!event.dataTransfer?.types.includes(EDragMime)) {
        return
      }
      event.preventDefault()
      event.dataTransfer.dropEffect = 'copy'
    })
    this.editor.addEventListener('drop', (event) => {
      const payload = readDragPayload(event.dataTransfer)
      if (!payload) {
        return
      }
      event.preventDefault()
      const source = payload.instanceId ? findChip(this.editor, payload.instanceId) : null
      this.dropChip(payload, event.clientX, event.clientY, source)
    })
  }

  private runCommand(name: string, args: readonly unknown[]): unknown {
    switch (name) {
      case EFieldlineCommand.focus:
        this.editor.focus()
        return true
      case EFieldlineCommand.blur:
        this.editor.blur()
        return true
      case EFieldlineCommand.getValue:
        return this.getValue()
      case EFieldlineCommand.setValue:
        this.setValue(asSegments(args[0]), { history: true })
        return this.getValue()
      case EFieldlineCommand.loadTemplate:
        this.loadTemplate(String(args[0] ?? ''), { history: true })
        return this.getValue()
      case EFieldlineCommand.insertChip: {
        const spec = asChip(args[0])
        if (!spec) {
          this.reject(ERejectReason.unknownChip)
          return null
        }
        return this.insertChip(spec, asCaret(args[1]))
      }
      case EFieldlineCommand.removeChip:
        return this.removeChip(String(args[0] ?? ''))
      case EFieldlineCommand.moveChip: {
        const request = asRecord(args[0])
        const instanceId = typeof request?.instanceId === 'string' ? request.instanceId : String(args[0] ?? '')
        return this.moveChipTo(instanceId, asCaret(request?.to ?? args[1]))
      }
      case EFieldlineCommand.insertText:
        this.insertTextValue(String(args[0] ?? ''), asCaret(args[1]))
        return this.getValue()
      case EFieldlineCommand.deleteSelection:
        return this.deleteSelection()
      case EFieldlineCommand.openMenu:
        this.openMenu(typeof args[0] === 'string' ? args[0] : undefined)
        return this.menu.opened
      case EFieldlineCommand.closeMenu:
        this.closeMenu()
        return true
      case EFieldlineCommand.moveMenu: {
        const spec = this.menu.move(Number(args[0] ?? 1))
        this.syncActiveDescendant()
        if (spec) {
          this.emit(EFieldlineEvent.menuHighlight, { chip: spec, query: this.menu.query })
        }
        return spec
      }
      case EFieldlineCommand.selectSuggestion:
        return this.selectSuggestion(String(args[0] ?? this.menu.activeSpec()?.id ?? ''))
      case EFieldlineCommand.setMenuItems:
        this.setMenuItems(asChipList(args[0]))
        return this.menu.list
      case EFieldlineCommand.setChips:
        this.setChips(asChipList(args[0]))
        return this.catalog
      case EFieldlineCommand.setTrigger:
        this.setTrigger(String(args[0] ?? EDefaultTrigger))
        return this.triggerValue
      case EFieldlineCommand.setMode:
        this.setMode(args[0] === 'input' ? 'input' : 'textarea')
        return this.modeValue
      case EFieldlineCommand.setPlaceholder:
        this.setPlaceholder(String(args[0] ?? ''))
        return this.placeholderValue
      case EFieldlineCommand.clear:
        this.setValue([], { history: true })
        this.closeMenu()
        return this.getValue()
      case EFieldlineCommand.undo:
        return this.undo()
      case EFieldlineCommand.redo:
        return this.redo()
      case EFieldlineCommand.selectAll:
        this.selectAll()
        return true
      default:
        this.reject(ERejectReason.unknownCommand)
        return null
    }
  }

  private onInput(): void {
    if (this.writing || this.composing) {
      return
    }
    const next = this.read()
    if (valueKey(next) !== valueKey(this.previous)) {
      this.history.push(this.previous)
      this.previous = next
      this.sync()
      this.emit(EFieldlineEvent.input, { value: this.getValue() })
    }
    this.captureTrigger()
  }

  private onKeyDown(event: KeyboardEvent): void {
    const meta = event.metaKey || event.ctrlKey
    if (meta && event.key.toLowerCase() === 'z') {
      event.preventDefault()
      if (event.shiftKey) {
        this.redo()
      } else {
        this.undo()
      }
      return
    }
    if (meta && event.key.toLowerCase() === 'y') {
      event.preventDefault()
      this.redo()
      return
    }
    if (this.menu.opened) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        this.command(EFieldlineCommand.moveMenu, event.key === 'ArrowDown' ? 1 : -1)
        return
      }
      if (event.key === 'Enter' || event.key === 'Tab') {
        event.preventDefault()
        const spec = this.menu.activeSpec()
        if (spec) {
          this.selectSuggestion(spec.id)
        }
        return
      }
      if (event.key === 'Escape') {
        event.preventDefault()
        this.closeMenu()
        return
      }
    }
    if (event.key === 'Enter' && this.modeValue === 'input') {
      event.preventDefault()
      this.emit(EFieldlineEvent.change, { value: this.getValue() })
      return
    }
    if (event.key !== 'Backspace' && event.key !== 'Delete') {
      return
    }
    const range = selectionRange(this.editor)
    if (!range) {
      return
    }
    const chip = chipBesideCaret(range, event.key === 'Backspace' ? 'prev' : 'next')
    if (!chip?.dataset.instanceId) {
      return
    }
    event.preventDefault()
    this.removeChip(chip.dataset.instanceId)
  }

  private onPaste(event: ClipboardEvent): void {
    if (!this.editable()) {
      event.preventDefault()
      return
    }
    event.preventDefault()
    let text = event.clipboardData?.getData('text/plain') ?? ''
    if (!text) {
      return
    }
    if (this.modeValue === 'input') {
      text = text.replace(/\r?\n/g, ' ')
    }
    this.emit(EFieldlineEvent.paste, { text })
    const range = selectionRange(this.editor) ?? endRange(this.editor)
    const previous = this.read()
    this.history.push(previous)
    this.writing = true
    range.deleteContents()
    if (this.pasteTokens && (text.includes('{{') || this.customSerializer)) {
      const parsed = parseTemplate(text, this.catalog, this.customSerializer ? this.serializeChip : undefined)
      insertFragment(this.editor, range, parsed, (segment) => this.createChip(segment))
    } else {
      const node = document.createTextNode(text)
      range.insertNode(node)
      placeCaretAfter(node)
    }
    this.writing = false
    this.previous = this.read()
    this.sync()
    this.emit(EFieldlineEvent.input, { value: this.getValue() })
    this.captureTrigger()
  }

  private captureTrigger(): void {
    if (!this.triggerValue || !this.editable()) {
      this.closeMenu()
      return
    }
    const caret = this.textCaret()
    if (!caret) {
      this.closeMenu()
      return
    }
    const raw = caret.node.textContent ?? ''
    const before = raw.slice(0, caret.offset).replaceAll(EZeroWidthSpace, '')
    const match = matchTrigger(before, this.triggerValue)
    if (!match) {
      this.closeMenu()
      return
    }
    const start = rawIndexForStripped(raw, match.start, EZeroWidthSpace)
    const triggerRange = document.createRange()
    triggerRange.setStart(caret.node, start)
    triggerRange.setEnd(caret.node, caret.offset)
    this.triggerRange = triggerRange
    this.menuOverride = null
    const opened = this.showMenu(match.query, !this.menu.opened)
    if (opened) {
      this.emit(EFieldlineEvent.trigger, { trigger: match.trigger, query: match.query })
    }
  }

  private showMenu(query: string, announce: boolean): boolean {
    const items = this.menuOverride ?? filterChips(this.catalog, query)
    if (announce && !this.request(EFieldlineEvent.beforeMenuOpen, { query, items })) {
      this.reject(ERejectReason.cancelled)
      return false
    }
    this.emit(EFieldlineEvent.menuQuery, { query, items })
    const shown = this.menuOverride ?? filterChips(this.catalog, query)
    this.menu.render(shown, query, 0)
    this.menu.open()
    this.placeMenu()
    this.editor.setAttribute('aria-expanded', 'true')
    this.syncActiveDescendant()
    this.bindOutside()
    if (announce) {
      this.emit(EFieldlineEvent.menuOpen, { query, items: shown })
    }
    return true
  }

  private placeMenu(): void {
    const range = this.triggerRange
    const rect = range?.getClientRects()[0] ?? range?.getBoundingClientRect() ?? this.editor.getBoundingClientRect()
    const left = Math.max(8, rect.left)
    this.menu.style.left = `${left}px`
    this.menu.style.top = `${rect.bottom + 4}px`
    const box = this.menu.getBoundingClientRect()
    if (box.bottom > window.innerHeight - 8) {
      this.menu.style.top = `${Math.max(8, rect.top - box.height - 4)}px`
    }
    if (box.right > window.innerWidth - 8) {
      this.menu.style.left = `${Math.max(8, window.innerWidth - box.width - 8)}px`
    }
  }

  private insertChipAtRange(spec: IChipSpec, range: Range): boolean {
    const current = this.read()
    if (!this.allowDuplicates && hasChipId(current, spec.id)) {
      this.reject(ERejectReason.duplicate)
      return false
    }
    if (this.maxChips !== null && countChips(current) >= this.maxChips) {
      this.reject(ERejectReason.maxChips)
      return false
    }
    const segment = chipSegment(spec)
    if (!this.request(EFieldlineEvent.beforeChipInsert, { chip: segment })) {
      this.reject(ERejectReason.cancelled)
      return false
    }
    const previous = this.read()
    this.history.push(previous)
    this.writing = true
    insertChipNode(this.editor, range, this.createChip(segment), null)
    this.writing = false
    this.previous = this.read()
    this.sync()
    this.emit(EFieldlineEvent.input, { value: this.getValue() })
    this.emit(EFieldlineEvent.chipInsert, { chip: segment, value: this.getValue() })
    return true
  }

  private undo(): boolean {
    const prior = this.history.undo(this.read())
    if (!prior) {
      return false
    }
    this.closeMenu()
    this.writing = true
    renderSegments(this.editor, prior, (segment) => this.createChip(segment))
    this.writing = false
    placeCaretAtEnd(this.editor)
    this.previous = this.read()
    this.sync()
    this.emit(EFieldlineEvent.input, { value: this.getValue() })
    return true
  }

  private redo(): boolean {
    const next = this.history.redo(this.read())
    if (!next) {
      return false
    }
    this.closeMenu()
    this.writing = true
    renderSegments(this.editor, next, (segment) => this.createChip(segment))
    this.writing = false
    placeCaretAtEnd(this.editor)
    this.previous = this.read()
    this.sync()
    this.emit(EFieldlineEvent.input, { value: this.getValue() })
    return true
  }

  private deleteSelection(): boolean {
    const range = selectionRange(this.editor)
    if (!range || range.collapsed || !this.canEdit()) {
      return false
    }
    const previous = this.read()
    this.history.push(previous)
    this.writing = true
    range.deleteContents()
    this.writing = false
    this.previous = this.read()
    this.sync()
    this.emit(EFieldlineEvent.input, { value: this.getValue() })
    return true
  }

  private selectAll(): void {
    const selection = window.getSelection()
    const range = document.createRange()
    range.selectNodeContents(this.editor)
    selection?.removeAllRanges()
    selection?.addRange(range)
  }

  private createChip(segment: IChipSegment): HTMLElement {
    const chip = document.createElement('field-chip') as FieldChipElement
    chip.contentEditable = 'false'
    chip.dataset.flReady = 'true'
    chip.dataset.instanceId = segment.instanceId
    chip.dataset.chipId = segment.id
    chip.dataset.chipLabel = segment.label
    chip.dataset.removable = segment.removable ? 'true' : 'false'
    chip.dataset.draggable = segment.draggable ? 'true' : 'false'
    if (segment.data) {
      chip.dataset.chipData = JSON.stringify(segment.data)
    }
    chip.setAttribute('aria-label', `${segment.label} chip`)
    const view = this.renderChip ? this.renderChip({ spec: segment, requestRemove: () => this.removeChip(segment.instanceId) }) : createDefaultChipView({ spec: segment, requestRemove: () => this.removeChip(segment.instanceId) })
    chip.replaceChildren(view)
    return chip
  }

  private textCaret(): { node: Text; offset: number } | null {
    const range = selectionRange(this.editor)
    if (!range?.collapsed) {
      return null
    }
    if (range.startContainer instanceof Text) {
      return { node: range.startContainer, offset: range.startOffset }
    }
    if (range.startContainer === this.editor) {
      const previous = this.editor.childNodes[range.startOffset - 1]
      if (previous instanceof Text) {
        return { node: previous, offset: previous.length }
      }
    }
    return null
  }

  private currentCaret(): ICaret {
    const range = selectionRange(this.editor)
    if (!range || !range.collapsed) {
      return caretEnd(this.read())
    }
    this.writing = true
    const probe = document.createTextNode(ECaretProbe)
    range.insertNode(probe)
    const segments = serializeEditor(this.editor)
    probe.remove()
    this.writing = false
    for (let index = 0; index < segments.length; index += 1) {
      const segment = segments[index]
      if (segment?.type === 'text' && segment.value.includes(ECaretProbe)) {
        return { segment: index, offset: segment.value.indexOf(ECaretProbe) }
      }
    }
    return caretEnd(this.read())
  }

  private read(): TSegment[] {
    return serializeEditor(this.editor)
  }

  private visibleChips(): readonly IChipSpec[] {
    return this.menuOverride ?? filterChips(this.catalog, this.menu.query)
  }

  private canEdit(): boolean {
    if (!this.editable()) {
      this.reject(this.hasAttribute('disabled') ? ERejectReason.disabled : ERejectReason.readonly)
      return false
    }
    return true
  }

  private editable(): boolean {
    return !this.hasAttribute('disabled') && !this.hasAttribute('readonly')
  }

  private sync(): void {
    this.syncEmpty()
    this.syncEditable()
    const template = segmentsToTemplate(this.read(), this.serializeChip)
    this.internals?.setFormValue(template)
  }

  private syncEmpty(): void {
    const empty = this.read().length === 0
    this.editor.classList.toggle('is-empty', empty)
    if (this.placeholderValue) {
      this.editor.dataset.placeholder = this.placeholderValue
    } else {
      delete this.editor.dataset.placeholder
    }
  }

  private syncEditable(): void {
    const editable = this.editable()
    this.editor.contentEditable = editable ? 'true' : 'false'
    this.editor.setAttribute('aria-disabled', editable ? 'false' : 'true')
    this.editor.setAttribute('aria-readonly', this.hasAttribute('readonly') ? 'true' : 'false')
  }

  private syncActiveDescendant(): void {
    const active = this.menu.querySelector('.is-active')
    if (active instanceof HTMLElement && active.id) {
      this.editor.setAttribute('aria-activedescendant', active.id)
      return
    }
    this.editor.removeAttribute('aria-activedescendant')
  }

  private applyMode(mode: TFieldMode): void {
    this.modeValue = mode
    if (this.getAttribute('mode') !== mode) {
      this.setAttribute('mode', mode)
    }
    this.editor.setAttribute('aria-multiline', mode === 'textarea' ? 'true' : 'false')
  }

  private setMode(mode: TFieldMode): void {
    this.applyMode(mode)
  }

  private setTrigger(trigger: string): void {
    this.triggerValue = trigger
    this.setAttribute('trigger', trigger)
  }

  private setPlaceholder(placeholder: string): void {
    this.placeholderValue = placeholder
    if (placeholder) {
      this.setAttribute('placeholder', placeholder)
    } else {
      this.removeAttribute('placeholder')
    }
    this.syncEmpty()
  }

  private setChips(chips: readonly IChipSpec[]): void {
    this.catalog = [...chips]
  }

  private readAttributes(): void {
    const mode = this.getAttribute('mode')
    this.applyMode(mode === 'input' ? 'input' : 'textarea')
    const trigger = this.getAttribute('trigger')
    if (trigger !== null) {
      this.triggerValue = trigger
    }
    const placeholder = this.getAttribute('placeholder')
    if (placeholder !== null) {
      this.placeholderValue = placeholder
    }
    const chips = this.getAttribute('chips')
    if (chips) {
      this.catalog = parseChipsAttribute(chips)
    }
    this.syncEditable()
  }

  private bindOutside(): void {
    if (this.outsidePointer) {
      return
    }
    this.outsidePointer = (event: PointerEvent) => {
      const target = event.target
      if (!(target instanceof Node) || this.contains(target)) {
        return
      }
      this.closeMenu()
    }
    document.addEventListener('pointerdown', this.outsidePointer)
  }

  private unbindOutside(): void {
    if (!this.outsidePointer) {
      return
    }
    document.removeEventListener('pointerdown', this.outsidePointer)
    this.outsidePointer = null
  }

  private request(name: string, detail: object): boolean {
    const event = new CustomEvent(name, { detail, bubbles: true, composed: true, cancelable: true })
    this.dispatchEvent(event)
    return !event.defaultPrevented
  }

  private emit(name: string, detail: object): void {
    this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }))
  }

  private reject(reason: TRejectReason): void {
    this.emit(EFieldlineEvent.reject, { reason, value: this.getValue() })
  }
}

function insertFragment(
  editor: HTMLElement,
  range: Range,
  segments: readonly TSegment[],
  createChip: (segment: IChipSegment) => HTMLElement,
): void {
  const holder = document.createElement('div')
  renderSegments(holder, segments, createChip)
  const anchor = document.createTextNode('')
  range.collapse(true)
  range.insertNode(anchor)
  while (holder.firstChild) {
    anchor.before(holder.firstChild)
  }
  anchor.remove()
  editor.focus()
  placeCaretAtEnd(editor)
}

function payloadToSpec(payload: IDragPayload): IChipSpec {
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

function parseChipsAttribute(raw: string): IChipSpec[] {
  try {
    const parsed = JSON.parse(raw) as unknown
    return asChipList(parsed)
  } catch {
    return []
  }
}

function asChipList(value: unknown): IChipSpec[] {
  if (!Array.isArray(value)) {
    return []
  }
  return value.map(asChip).filter((chip): chip is IChipSpec => chip !== null)
}

function asChip(value: unknown): IChipSpec | null {
  if (!value || typeof value !== 'object') {
    return null
  }
  const record = value as IChipSpec
  if (typeof record.id !== 'string' || typeof record.label !== 'string') {
    return null
  }
  return record
}

function asSegments(value: unknown): TSegment[] {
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

function asCaret(value: unknown): ICaret | undefined {
  if (!value || typeof value !== 'object') {
    return undefined
  }
  const record = value as ICaret
  if (typeof record.segment !== 'number' || typeof record.offset !== 'number') {
    return undefined
  }
  return record
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object') {
    return null
  }
  return value as Record<string, unknown>
}
