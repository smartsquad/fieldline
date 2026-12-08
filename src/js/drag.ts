import { EDragMime, EDragThresholdPx } from '../core/constants'
import { passedDragThreshold } from '../core/segments'
import type { IChipSpec, IDragPayload } from '../core/types'
import { getActiveField } from './active'
import { rangeFromPoint } from './dom'
import type { TGhostRenderer } from './view'

interface IDropTarget {
  dropChip: (payload: IDragPayload, x: number, y: number, source: HTMLElement | null) => boolean
  renderGhost?: TGhostRenderer
}

interface IDragSession {
  pointerId: number
  payload: IDragPayload
  spec: IChipSpec
  source: HTMLElement | null
  origin: HTMLElement
  ghost: HTMLElement | null
  startX: number
  startY: number
  active: boolean
  ghostRenderer: TGhostRenderer
}

let session: IDragSession | null = null
let listening = false

function asTarget(node: Element | null): IDropTarget | null {
  const host = node?.closest('tagging-input')
  if (!host || !('dropChip' in host)) {
    return null
  }
  return host as unknown as IDropTarget
}

function targetAt(x: number, y: number): IDropTarget | null {
  const node = document.elementFromPoint(x, y)
  return asTarget(node)
}

export function payloadFromChip(chip: HTMLElement, source: 'palette' | 'field'): IDragPayload {
  let data: IDragPayload['data']
  if (chip.dataset.chipData) {
    try {
      const parsed = JSON.parse(chip.dataset.chipData) as unknown
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        const record: Record<string, string> = {}
        for (const [key, value] of Object.entries(parsed)) {
          if (typeof value === 'string') {
            record[key] = value
          }
        }
        if (Object.keys(record).length > 0) {
          data = record
        }
      }
    } catch {
      data = undefined
    }
  }
  return {
    id: chip.dataset.chipId || chip.getAttribute('chip-id') || '',
    label: chip.dataset.chipLabel || chip.getAttribute('label') || '',
    instanceId: chip.dataset.instanceId,
    source,
    removable: chip.dataset.removable !== 'false',
    draggable: chip.dataset.draggable !== 'false',
    ...(data ? { data } : {}),
  }
}

function ensureListeners(): void {
  if (listening || typeof window === 'undefined') {
    return
  }
  listening = true
  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onPointerUp)
  window.addEventListener('pointercancel', onPointerUp)
}

function finish(commit: boolean, x: number, y: number): void {
  const drag = session
  session = null
  if (!drag) {
    return
  }
  drag.ghost?.remove()
  drag.origin.classList.remove('is-origin')
  if (!drag.active) {
    return
  }
  if (!commit) {
    drag.origin.dispatchEvent(
      new CustomEvent('tagging-input-drag-cancel', {
        bubbles: true,
        composed: true,
        detail: { chip: drag.payload },
      }),
    )
    return
  }
  const target = targetAt(x, y)
  const dropped = target?.dropChip(drag.payload, x, y, drag.source) ?? false
  drag.origin.dispatchEvent(
    new CustomEvent(dropped ? 'tagging-input-drag-end' : 'tagging-input-drag-cancel', {
      bubbles: true,
      composed: true,
      detail: { chip: drag.payload, x, y },
    }),
  )
}

function onPointerMove(event: PointerEvent): void {
  const drag = session
  if (!drag || event.pointerId !== drag.pointerId) {
    return
  }
  const dx = event.clientX - drag.startX
  const dy = event.clientY - drag.startY
  if (!drag.active && !passedDragThreshold(dx, dy, EDragThresholdPx)) {
    return
  }
  if (!drag.active) {
    drag.active = true
    const ghost = drag.ghostRenderer(drag.spec)
    ghost.classList.add('tagging-ghost')
    document.body.append(ghost)
    drag.ghost = ghost
    drag.origin.classList.add('is-origin')
    drag.origin.dispatchEvent(
      new CustomEvent('tagging-input-drag-start', {
        bubbles: true,
        composed: true,
        detail: { chip: drag.payload },
      }),
    )
  }
  if (!drag.ghost) {
    return
  }
  drag.ghost.style.left = `${event.clientX}px`
  drag.ghost.style.top = `${event.clientY}px`
  const editor = document.elementFromPoint(event.clientX, event.clientY)?.closest('tagging-input')?.querySelector('.tagging-editor')
  const range = editor instanceof HTMLElement ? rangeFromPoint(event.clientX, event.clientY, editor) : null
  drag.ghost.classList.toggle('is-armed', Boolean(range))
  if (range) {
    const selection = window.getSelection()
    selection?.removeAllRanges()
    selection?.addRange(range)
  }
}

function onPointerUp(event: PointerEvent): void {
  const drag = session
  if (!drag || event.pointerId !== drag.pointerId) {
    return
  }
  if (!drag.active && drag.payload.source === 'palette') {
    session = null
    drag.ghost?.remove()
    const field = getActiveField() ?? document.querySelector('tagging-input')
    if (field && 'insertChip' in field) {
      const insert = field as unknown as { insertChip: (spec: IChipSpec) => unknown }
      insert.insertChip({
        id: drag.payload.id,
        label: drag.payload.label,
        ...(drag.payload.data ? { data: drag.payload.data } : {}),
        removable: drag.payload.removable,
        draggable: drag.payload.draggable,
      })
    }
    return
  }
  finish(true, event.clientX, event.clientY)
}

export function bindChipDrag(chip: HTMLElement, ghostRenderer: () => TGhostRenderer): void {
  ensureListeners()
  chip.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) {
      return
    }
    if ((event.target as Element | null)?.closest('.tagging-chip-remove')) {
      return
    }
    if (chip.dataset.draggable === 'false') {
      return
    }
    const sourceKind = chip.hasAttribute('source') ? 'palette' : 'field'
    const payload = payloadFromChip(chip, sourceKind)
    event.preventDefault()
    session = {
      pointerId: event.pointerId,
      payload,
      spec: {
        id: payload.id,
        label: payload.label,
        ...(payload.data ? { data: payload.data } : {}),
      },
      source: sourceKind === 'field' ? chip : null,
      origin: chip,
      ghost: null,
      startX: event.clientX,
      startY: event.clientY,
      active: false,
      ghostRenderer: ghostRenderer(),
    }
  })

  chip.draggable = chip.dataset.draggable !== 'false'
  chip.addEventListener('dragstart', (event) => {
    if (chip.dataset.draggable === 'false') {
      event.preventDefault()
      return
    }
    const payload = payloadFromChip(chip, chip.hasAttribute('source') ? 'palette' : 'field')
    event.dataTransfer?.setData(EDragMime, JSON.stringify(payload))
    event.dataTransfer?.setData('text/plain', payload.label)
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = payload.source === 'field' ? 'move' : 'copy'
    }
  })
}

export function readDragPayload(transfer: DataTransfer | null): IDragPayload | null {
  if (!transfer) {
    return null
  }
  const raw = transfer.getData(EDragMime)
  if (!raw) {
    return null
  }
  try {
    const parsed = JSON.parse(raw) as IDragPayload
    if (!parsed || typeof parsed.id !== 'string' || typeof parsed.label !== 'string') {
      return null
    }
    return parsed
  } catch {
    return null
  }
}
