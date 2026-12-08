import type { IChipSegment, IChipSpec } from '../core/types'

export interface IChipViewApi {
  spec: IChipSegment
  requestRemove: () => void
}

export interface IMenuItemApi {
  spec: IChipSpec
  query: string
  active: boolean
}

export type TChipRenderer = (api: IChipViewApi) => HTMLElement

export type TMenuItemRenderer = (api: IMenuItemApi) => HTMLElement

export type TMenuEmptyRenderer = (query: string) => HTMLElement

export type TGhostRenderer = (spec: IChipSpec) => HTMLElement

/** Returns the renderer unchanged. Use it when a host wants a named hook instead of an inline function. */
export function defineChipRenderer(renderer: TChipRenderer): TChipRenderer {
  return renderer
}

export function defineMenuItemRenderer(renderer: TMenuItemRenderer): TMenuItemRenderer {
  return renderer
}

export function taggingInputClass(...parts: Array<string | false | null | undefined>): string {
  return parts.filter((part): part is string => Boolean(part)).join(' ')
}

function removeIcon(): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('width', '10')
  svg.setAttribute('height', '10')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('fill', 'none')
  svg.setAttribute('stroke', 'currentColor')
  svg.setAttribute('stroke-width', '2.5')
  svg.setAttribute('stroke-linecap', 'round')
  svg.setAttribute('aria-hidden', 'true')
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  path.setAttribute('d', 'M18 6 6 18M6 6l12 12')
  svg.append(path)
  return svg
}

export function createDefaultChipView(api: IChipViewApi): HTMLElement {
  const view = document.createElement('span')
  view.className = 'tagging-chip-view'
  const label = document.createElement('span')
  label.className = 'tagging-chip-label'
  label.textContent = api.spec.label
  view.append(label)
  if (api.spec.removable) {
    const remove = document.createElement('button')
    remove.type = 'button'
    remove.className = 'tagging-chip-remove'
    remove.tabIndex = -1
    remove.setAttribute('aria-label', `Remove ${api.spec.label}`)
    remove.append(removeIcon())
    remove.addEventListener('pointerdown', (event) => {
      event.stopPropagation()
    })
    remove.addEventListener('mousedown', (event) => {
      event.preventDefault()
      event.stopPropagation()
    })
    remove.addEventListener('click', (event) => {
      event.preventDefault()
      event.stopPropagation()
      api.requestRemove()
    })
    view.append(remove)
  }
  return view
}

export function createDefaultMenuItem(api: IMenuItemApi): HTMLElement {
  const item = document.createElement('div')
  item.className = taggingInputClass('tagging-menu-item', api.active && 'is-active')
  item.setAttribute('role', 'option')
  item.setAttribute('aria-selected', api.active ? 'true' : 'false')
  item.dataset.chipId = api.spec.id
  const label = document.createElement('span')
  label.className = 'tagging-menu-label'
  label.textContent = api.spec.label
  item.append(label)
  if (api.spec.description) {
    const description = document.createElement('span')
    description.className = 'tagging-menu-desc'
    description.textContent = api.spec.description
    item.append(description)
  }
  return item
}

export function createDefaultMenuEmpty(query: string): HTMLElement {
  const empty = document.createElement('div')
  empty.className = 'tagging-menu-empty'
  empty.textContent = query ? `No matches for "${query}"` : 'No tags'
  return empty
}

export function createDefaultGhost(spec: IChipSpec): HTMLElement {
  const ghost = document.createElement('div')
  ghost.className = 'tagging-ghost'
  ghost.textContent = spec.label
  return ghost
}

export function writeChipDataset(element: HTMLElement, spec: IChipSpec, instanceId?: string): void {
  element.dataset.chipId = spec.id
  element.dataset.chipLabel = spec.label
  element.dataset.removable = spec.removable === false ? 'false' : 'true'
  element.dataset.draggable = spec.draggable === false ? 'false' : 'true'
  if (instanceId) {
    element.dataset.instanceId = instanceId
  }
  if (spec.data && Object.keys(spec.data).length > 0) {
    element.dataset.chipData = JSON.stringify(spec.data)
  } else {
    delete element.dataset.chipData
  }
}
