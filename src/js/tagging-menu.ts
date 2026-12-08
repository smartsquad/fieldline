import { groupChips } from '../core/filter'
import type { IChipSpec } from '../core/types'
import { createDefaultMenuEmpty, createDefaultMenuItem, type TMenuEmptyRenderer, type TMenuItemRenderer } from './view'

export class TaggingMenuElement extends HTMLElement {
  private items: IChipSpec[] = []

  private queryValue = ''

  private activeIndex = 0

  private itemRenderer: TMenuItemRenderer = createDefaultMenuItem

  private emptyRenderer: TMenuEmptyRenderer = createDefaultMenuEmpty

  private onPick: ((spec: IChipSpec) => void) | null = null

  connectedCallback(): void {
    this.classList.add('tagging-menu')
    this.dataset.taggingChrome = 'true'
    this.setAttribute('role', 'listbox')
    this.tabIndex = -1
    this.addEventListener('pointerdown', (event) => {
      event.preventDefault()
    })
    this.addEventListener('click', (event) => {
      const target = event.target
      if (!(target instanceof Element)) {
        return
      }
      const item = target.closest('[data-chip-id]')
      if (!(item instanceof HTMLElement)) {
        return
      }
      const spec = this.items.find((chip) => chip.id === item.dataset.chipId)
      if (spec) {
        this.onPick?.(spec)
      }
    })
  }

  get opened(): boolean {
    return this.classList.contains('is-open')
  }

  setHandlers(onPick: (spec: IChipSpec) => void): void {
    this.onPick = onPick
  }

  setRenderers(item: TMenuItemRenderer | undefined, empty: TMenuEmptyRenderer | undefined): void {
    this.itemRenderer = item ?? createDefaultMenuItem
    this.emptyRenderer = empty ?? createDefaultMenuEmpty
  }

  get query(): string {
    return this.queryValue
  }

  get list(): readonly IChipSpec[] {
    return this.items
  }

  activeSpec(): IChipSpec | null {
    return this.items[this.activeIndex] ?? null
  }

  open(): void {
    this.classList.add('is-open')
    this.hidden = false
  }

  close(): void {
    this.classList.remove('is-open')
    this.hidden = true
  }

  render(items: readonly IChipSpec[], query: string, activeIndex = 0): void {
    this.items = groupChips(items).flatMap((group) => group.items)
    this.queryValue = query
    this.activeIndex = this.items.length === 0 ? 0 : Math.max(0, Math.min(activeIndex, this.items.length - 1))
    this.replaceChildren()
    if (this.items.length === 0) {
      this.append(this.emptyRenderer(query))
      return
    }
    let option = 0
    for (const group of groupChips(this.items)) {
      if (group.group) {
        const heading = document.createElement('div')
        heading.className = 'tagging-menu-group'
        heading.textContent = group.group
        this.append(heading)
      }
      for (const spec of group.items) {
        const element = this.itemRenderer({
          spec,
          query,
          active: option === this.activeIndex,
        })
        element.dataset.chipId = spec.id
        element.id = `${this.id || 'tagging-menu'}-opt-${option}`
        if (option === this.activeIndex) {
          element.classList.add('is-active')
          element.setAttribute('aria-selected', 'true')
        }
        this.append(element)
        option += 1
      }
    }
    const active = this.querySelector('.is-active')
    if (active && 'scrollIntoView' in active) {
      active.scrollIntoView({ block: 'nearest' })
    }
  }

  move(delta: number): IChipSpec | null {
    if (this.items.length === 0) {
      return null
    }
    const next = (this.activeIndex + delta + this.items.length) % this.items.length
    this.render(this.items, this.queryValue, next)
    return this.activeSpec()
  }
}
