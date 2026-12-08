import { EZeroWidthSpace } from '../core/constants'
import { mergeText } from '../core/segments'
import type { IChipSegment, TSegment } from '../core/types'

type TCaretPointDocument = Document & {
  caretRangeFromPoint?: (x: number, y: number) => Range | null
  caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null
}

export function isChipElement(node: Node | null): boolean {
  return node instanceof HTMLElement && (node.localName === 'tagging-chip' || node.classList.contains('tagging-chip'))
}

export function readChipData(raw: string | undefined): Readonly<Record<string, string>> | undefined {
  if (!raw) {
    return undefined
  }
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return undefined
    }
    const data: Record<string, string> = {}
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === 'string') {
        data[key] = value
      }
    }
    return Object.keys(data).length > 0 ? data : undefined
  } catch {
    return undefined
  }
}

export function segmentFromChip(node: HTMLElement): IChipSegment {
  const data = readChipData(node.dataset.chipData)
  const segment: IChipSegment = {
    type: 'chip',
    instanceId: node.dataset.instanceId || node.dataset.chipId || 'chip',
    id: node.dataset.chipId ?? '',
    label: node.dataset.chipLabel || node.querySelector('.tagging-chip-label')?.textContent || node.getAttribute('label') || '',
    removable: node.dataset.removable !== 'false',
    draggable: node.dataset.draggable !== 'false',
  }
  if (data) {
    segment.data = data
  }
  return segment
}

/**
 * Walk the editor and return text and chips in reading order.
 * Adjacent text collapses, including newlines the browser stored as `<br>` or a line `<div>`.
 */
export function serializeEditor(editor: HTMLElement): TSegment[] {
  const raw: TSegment[] = []

  const walk = (node: Node): void => {
    if (node.nodeType === Node.TEXT_NODE) {
      const value = (node.textContent ?? '').replaceAll(EZeroWidthSpace, '')
      if (value) {
        raw.push({ type: 'text', value })
      }
      return
    }
    if (!(node instanceof HTMLElement)) {
      return
    }
    if (node.dataset.taggingChrome === 'true') {
      return
    }
    if (isChipElement(node)) {
      raw.push(segmentFromChip(node))
      return
    }
    if (node.tagName === 'BR') {
      raw.push({ type: 'text', value: '\n' })
      return
    }
    if ((node.tagName === 'DIV' || node.tagName === 'P') && node !== editor && raw.length > 0) {
      const last = raw[raw.length - 1]
      if (!(last?.type === 'text' && last.value.endsWith('\n'))) {
        raw.push({ type: 'text', value: '\n' })
      }
    }
    node.childNodes.forEach(walk)
  }

  editor.childNodes.forEach(walk)
  return mergeText(raw)
}

export function renderSegments(
  editor: HTMLElement,
  segments: readonly TSegment[],
  createChip: (segment: IChipSegment) => HTMLElement,
): void {
  const fragment = document.createDocumentFragment()
  for (const segment of segments) {
    if (segment.type === 'text') {
      const lines = segment.value.split('\n')
      lines.forEach((line, index) => {
        if (index > 0) {
          fragment.append(document.createElement('br'))
        }
        if (line) {
          fragment.append(document.createTextNode(line))
        }
      })
      continue
    }
    fragment.append(createChip(segment))
    fragment.append(document.createTextNode(EZeroWidthSpace))
  }
  editor.replaceChildren(fragment)
}

export function insertFragment(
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

export function rangeOutsideChip(range: Range): Range {
  const element = range.startContainer instanceof Element ? range.startContainer : range.startContainer.parentElement
  const chip = element?.closest('tagging-chip, .tagging-chip')
  if (!(chip instanceof HTMLElement)) {
    return range
  }
  const next = document.createRange()
  next.setStartAfter(chip)
  next.collapse(true)
  return next
}

export function rangeFromPoint(x: number, y: number, editor: HTMLElement): Range | null {
  const doc = document as TCaretPointDocument
  let range: Range | null = null
  if (typeof doc.caretRangeFromPoint === 'function') {
    range = doc.caretRangeFromPoint(x, y)
  } else if (typeof doc.caretPositionFromPoint === 'function') {
    const position = doc.caretPositionFromPoint(x, y)
    if (position) {
      range = document.createRange()
      range.setStart(position.offsetNode, position.offset)
      range.collapse(true)
    }
  }
  if (!range || !editor.contains(range.startContainer)) {
    return null
  }
  return rangeOutsideChip(range)
}

export function selectionRange(editor: HTMLElement): Range | null {
  const selection = window.getSelection()
  if (!selection || selection.rangeCount === 0) {
    return null
  }
  const range = selection.getRangeAt(0)
  if (!editor.contains(range.startContainer)) {
    return null
  }
  return range
}

export function endRange(editor: HTMLElement): Range {
  const range = document.createRange()
  range.selectNodeContents(editor)
  range.collapse(false)
  return range
}

export function placeCaretAfter(node: Node): void {
  const spacer = node.nextSibling
  const selection = window.getSelection()
  const caret = document.createRange()
  if (spacer?.nodeType === Node.TEXT_NODE) {
    caret.setStart(spacer, spacer.textContent?.length ?? 0)
  } else {
    caret.setStartAfter(node)
  }
  caret.collapse(true)
  selection?.removeAllRanges()
  selection?.addRange(caret)
}

export function placeCaretAtEnd(editor: HTMLElement): void {
  const selection = window.getSelection()
  const caret = endRange(editor)
  selection?.removeAllRanges()
  selection?.addRange(caret)
}

function stripCaretSpacer(node: Node): void {
  const next = node.nextSibling
  if (next?.nodeType === Node.TEXT_NODE && next.textContent === EZeroWidthSpace) {
    next.remove()
  }
}

/**
 * Insert `chip` at `range`.
 * A marker is planted first so removing `source` cannot collapse the range back to the start.
 */
export function insertChipNode(editor: HTMLElement, range: Range, chip: HTMLElement, source: HTMLElement | null): void {
  const marker = document.createTextNode('')
  const rangeHitsSource = source !== null && (source === range.startContainer || source.contains(range.startContainer))
  if (rangeHitsSource && source) {
    source.after(marker)
  } else {
    const working = range.cloneRange()
    working.collapse(true)
    working.insertNode(marker)
  }
  if (source?.isConnected) {
    if (source.contains(marker)) {
      source.after(marker)
    }
    stripCaretSpacer(source)
    source.remove()
  }
  const parent = marker.parentNode
  if (!parent) {
    return
  }
  parent.insertBefore(chip, marker)
  parent.insertBefore(document.createTextNode(EZeroWidthSpace), marker)
  marker.remove()
  editor.focus()
  placeCaretAfter(chip)
}

function skipEmptyText(node: Node | null, direction: 'prev' | 'next'): Node | null {
  let current = node
  while (current && current.nodeType === Node.TEXT_NODE && (current.textContent ?? '').replaceAll(EZeroWidthSpace, '') === '') {
    current = direction === 'prev' ? current.previousSibling : current.nextSibling
  }
  return current
}

export function chipBesideCaret(range: Range, direction: 'prev' | 'next'): HTMLElement | null {
  if (!range.collapsed) {
    return null
  }
  const { startContainer, startOffset } = range
  if (startContainer.nodeType === Node.TEXT_NODE) {
    const text = startContainer.textContent ?? ''
    const before = text.slice(0, startOffset).replaceAll(EZeroWidthSpace, '')
    const after = text.slice(startOffset).replaceAll(EZeroWidthSpace, '')
    if (direction === 'prev' && before === '') {
      const previous = skipEmptyText(startContainer.previousSibling, 'prev')
      if (previous instanceof HTMLElement && isChipElement(previous)) {
        return previous
      }
    }
    if (direction === 'next' && after === '') {
      const next = skipEmptyText(startContainer.nextSibling, 'next')
      if (next instanceof HTMLElement && isChipElement(next)) {
        return next
      }
    }
    return null
  }
  if (startContainer instanceof HTMLElement) {
    const index = direction === 'prev' ? startOffset - 1 : startOffset
    const node = skipEmptyText(startContainer.childNodes[index] ?? null, direction)
    if (node instanceof HTMLElement && isChipElement(node)) {
      return node
    }
  }
  return null
}

export function findChip(editor: HTMLElement, instanceId: string): HTMLElement | null {
  for (const node of editor.querySelectorAll('tagging-chip, .tagging-chip')) {
    if (node instanceof HTMLElement && node.dataset.instanceId === instanceId) {
      return node
    }
  }
  return null
}

export function removeChipNode(chip: HTMLElement): void {
  stripCaretSpacer(chip)
  chip.remove()
}
