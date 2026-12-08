import { TaggingChipElement } from './tagging-chip'
import { TaggingInputElement } from './tagging-input'
import { TaggingMenuElement } from './tagging-menu'

export function defineTaggingInputElements(): void {
  if (typeof customElements === 'undefined') {
    return
  }
  if (!customElements.get('tagging-menu')) {
    customElements.define('tagging-menu', TaggingMenuElement)
  }
  if (!customElements.get('tagging-chip')) {
    customElements.define('tagging-chip', TaggingChipElement)
  }
  if (!customElements.get('tagging-input')) {
    customElements.define('tagging-input', TaggingInputElement)
  }
}
