import { chipSegment } from '../core/segments'
import type { IChipSegment, IChipSpec } from '../core/types'
import { getActiveField } from './active'
import { bindChipDrag } from './drag'
import { createDefaultChipView, createDefaultGhost, writeChipDataset, type TGhostRenderer } from './view'

export class TaggingChipElement extends HTMLElement {
  connectedCallback(): void {
    this.contentEditable = 'false'
    this.setAttribute('role', this.hasAttribute('source') ? 'button' : 'group')
    if (this.hasAttribute('source') && this.dataset.removable === undefined && !this.hasAttribute('removable')) {
      this.dataset.removable = 'false'
    }
    const label = this.chipLabel()
    if (!this.getAttribute('aria-label') && label) {
      this.setAttribute('aria-label', this.hasAttribute('source') ? label : `${label} chip`)
    }
    if (this.dataset.taggingBound === 'true') {
      return
    }
    this.dataset.taggingBound = 'true'
    bindChipDrag(this, () => this.ghostRenderer())
    if (this.dataset.taggingReady === 'true' || this.querySelector('.tagging-chip-view')) {
      return
    }
    const segment = this.toSegment()
    if (!segment.id && !segment.label) {
      return
    }
    this.append(createDefaultChipView({ spec: segment, requestRemove: () => this.requestRemove() }))
  }

  private ghostRenderer(): TGhostRenderer {
    const field = this.closest('tagging-input') ?? getActiveField()
    if (field && 'ghostRenderer' in field) {
      return (field as unknown as { ghostRenderer: TGhostRenderer }).ghostRenderer
    }
    return createDefaultGhost
  }

  private chipLabel(): string {
    return this.dataset.chipLabel || this.getAttribute('label') || ''
  }

  toSpec(): IChipSpec {
    const spec: IChipSpec = {
      id: this.dataset.chipId || this.getAttribute('chip-id') || '',
      label: this.chipLabel(),
    }
    if (this.dataset.removable === 'false') {
      spec.removable = false
    }
    if (this.dataset.draggable === 'false') {
      spec.draggable = false
    }
    if (this.dataset.chipData) {
      try {
        const parsed = JSON.parse(this.dataset.chipData) as unknown
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          const data: Record<string, string> = {}
          for (const [key, value] of Object.entries(parsed)) {
            if (typeof value === 'string') {
              data[key] = value
            }
          }
          if (Object.keys(data).length > 0) {
            spec.data = data
          }
        }
      } catch {
        spec.data = undefined
      }
    }
    return spec
  }

  toSegment(): IChipSegment {
    return chipSegment(this.toSpec(), this.dataset.instanceId)
  }

  requestRemove(): void {
    const field = this.closest('tagging-input')
    if (field && 'removeChip' in field && this.dataset.instanceId && !this.hasAttribute('source')) {
      ;(field as unknown as { removeChip: (instanceId: string) => boolean }).removeChip(this.dataset.instanceId)
      return
    }
    this.dispatchEvent(new CustomEvent('tagging-input-chip-remove', { bubbles: true, composed: true, detail: { chip: this.toSpec() } }))
    if (this.hasAttribute('source')) {
      return
    }
    this.remove()
  }

  static fromSpec(spec: IChipSpec, source = false): TaggingChipElement {
    const chip = document.createElement('tagging-chip') as TaggingChipElement
    writeChipDataset(chip, spec)
    chip.setAttribute('chip-id', spec.id)
    chip.setAttribute('label', spec.label)
    if (source) {
      chip.setAttribute('source', '')
      chip.dataset.removable = 'false'
    }
    return chip
  }
}
