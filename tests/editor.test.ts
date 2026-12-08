import { beforeEach, describe, expect, it } from 'vitest'
import { ETaggingInputCommand, ETaggingInputEvent, ERejectReason } from '../src/core/constants'
import type { IChipSpec } from '../src/core/types'
import { defineTaggingInputElements } from '../src/js/elements'
import type { TaggingInputElement } from '../src/js/tagging-input'
import { mountTaggingInput } from '../src/js/mount'
import { createDefaultChipView } from '../src/js/view'

const EChips: readonly IChipSpec[] = [
  { id: 'user', label: 'User', keywords: ['person'] },
  { id: 'date', label: 'Date' },
  { id: 'amount', label: 'Amount' },
  { id: 'status', label: 'Status' },
]

function spec(id: string): IChipSpec {
  const found = EChips.find((chip) => chip.id === id)
  if (!found) {
    throw new Error(id)
  }
  return found
}

function field(): TaggingInputElement {
  const element = document.createElement('tagging-input') as TaggingInputElement
  document.body.append(element)
  element.chips = EChips
  return element
}

describe('tagging-input', () => {
  beforeEach(() => {
    defineTaggingInputElements()
    document.body.replaceChildren()
  })

  it('round-trips a seeded draft through the template', () => {
    const element = field()
    element.loadTemplate('Send the invoice to {{user}} before {{date}}.', { history: false, emit: false })
    expect(element.getValue().template).toBe('Send the invoice to {{user}} before {{date}}.')
    expect(element.getValue().text).toBe('Send the invoice to User before Date.')
    expect(element.editor.querySelectorAll('tagging-chip')).toHaveLength(2)
  })

  it('inserts, removes, undoes, and redoes a chip', () => {
    const element = field()
    element.insertTextValue('Hello')
    const inserted = element.command(ETaggingInputCommand.insertChip, spec('user'))
    if (!inserted || typeof inserted !== 'object' || !('instanceId' in inserted) || typeof inserted.instanceId !== 'string') {
      throw new Error('insert failed')
    }
    expect(element.getValue().template).toBe('Hello{{user}}')
    element.command(ETaggingInputCommand.removeChip, inserted.instanceId)
    expect(element.getValue().template).toBe('Hello')
    expect(element.command(ETaggingInputCommand.undo)).toBe(true)
    expect(element.getValue().template).toBe('Hello{{user}}')
    expect(element.command(ETaggingInputCommand.redo)).toBe(true)
    expect(element.getValue().template).toBe('Hello')
  })

  it('opens the menu from @ and replaces the query with the chip', () => {
    const element = field()
    const queries: string[] = []
    element.addEventListener(ETaggingInputEvent.menuQuery, (event) => {
      queries.push((event as CustomEvent<{ query: string }>).detail.query)
    })
    element.setValue([{ type: 'text', value: 'Hello @use' }], { history: false, emit: false })
    const text = element.editor.firstChild
    if (!(text instanceof Text)) {
      throw new Error('missing text')
    }
    element.editor.focus()
    const range = document.createRange()
    range.setStart(text, text.length)
    range.collapse(true)
    const selection = window.getSelection()
    selection?.removeAllRanges()
    selection?.addRange(range)
    element.command(ETaggingInputCommand.openMenu)
    expect(element.menu.opened).toBe(true)
    expect(element.menu.list.map((chip) => chip.id)).toEqual(['user'])
    element.command(ETaggingInputCommand.selectSuggestion, 'user')
    expect(element.menu.opened).toBe(false)
    expect(element.getValue().template).toBe('Hello {{user}}')
    expect(queries).toContain('use')
  })

  it('accepts an external command event', () => {
    const element = field()
    const event = new CustomEvent(ETaggingInputEvent.command, {
      detail: { command: ETaggingInputCommand.insertChip, args: [spec('amount')] },
    })
    element.dispatchEvent(event)
    const detail = event.detail
    if (!detail || typeof detail !== 'object' || !('result' in detail)) {
      throw new Error('missing command result')
    }
    const result = detail.result
    if (!result || typeof result !== 'object' || !('id' in result)) {
      throw new Error('missing chip')
    }
    expect(result.id).toBe('amount')
    expect(element.getValue().template).toBe('{{amount}}')
  })

  it('cancels an insert and enforces maxChips and duplicates', () => {
    const element = field()
    element.configure({ maxChips: 1, allowDuplicates: false })
    element.addEventListener(ETaggingInputEvent.beforeChipInsert, (event) => {
      if ((event as CustomEvent<{ chip: { id: string } }>).detail.chip.id === 'date') {
        event.preventDefault()
      }
    })
    const reasons: string[] = []
    element.addEventListener(ETaggingInputEvent.reject, (event) => {
      reasons.push((event as CustomEvent<{ reason: string }>).detail.reason)
    })
    expect(element.insertChip(spec('date'))).toBeNull()
    expect(reasons).toContain(ERejectReason.cancelled)
    element.insertChip(spec('user'))
    expect(element.insertChip(spec('user'))).toBeNull()
    expect(reasons).toContain(ERejectReason.duplicate)
    expect(element.insertChip(spec('amount'))).toBeNull()
    expect(reasons).toContain(ERejectReason.maxChips)
  })

  it('uses a custom chip view', () => {
    const element = field()
    element.configure({
      renderChip: (api) => {
        const view = createDefaultChipView(api)
        view.dataset.custom = api.spec.id
        return view
      },
    })
    element.insertChip(spec('status'))
    expect(element.editor.querySelector('[data-custom="status"]')).not.toBeNull()
  })

  it('rejects edits when readonly', () => {
    const element = field()
    element.setAttribute('readonly', '')
    expect(element.insertChip(spec('user'))).toBeNull()
    expect(element.editor.contentEditable).toBe('false')
  })

  it('keeps a single line in input mode', () => {
    const element = field()
    element.mode = 'input'
    element.insertTextValue('one\ntwo')
    expect(element.getValue().text).toBe('one two')
    const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
    element.editor.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
  })

  it('drops a palette payload at the end when the point has no caret', () => {
    const element = field()
    element.insertTextValue('Go ')
    expect(element.dropChip({ id: 'date', label: 'Date', source: 'palette' }, 0, 0, null)).toBe(true)
    expect(element.getValue().template).toContain('{{date}}')
  })

  it('mounts into a host and destroys the element', () => {
    const host = document.createElement('div')
    document.body.append(host)
    const handle = mountTaggingInput(host, { chips: EChips, template: 'Hi {{user}}' })
    expect(host.querySelector('tagging-input')).not.toBeNull()
    expect(handle.getValue().text).toBe('Hi User')
    handle.command(ETaggingInputCommand.clear)
    expect(handle.getValue().template).toBe('')
    handle.destroy()
    expect(host.querySelector('tagging-input')).toBeNull()
  })

  it('removes the chip beside the caret on backspace', () => {
    const element = field()
    element.loadTemplate('Hi {{user}}', { history: false, emit: false })
    const chip = element.editor.querySelector('tagging-chip')
    expect(chip).not.toBeNull()
    const spacer = chip?.nextSibling
    expect(spacer?.nodeType).toBe(Node.TEXT_NODE)
    const range = document.createRange()
    range.setStart(spacer as Text, (spacer as Text).length)
    range.collapse(true)
    const selection = window.getSelection()
    selection?.removeAllRanges()
    selection?.addRange(range)
    const event = new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true, cancelable: true })
    element.editor.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
    expect(element.getValue().template).toBe('Hi ')
  })
})
