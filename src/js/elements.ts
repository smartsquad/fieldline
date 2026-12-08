import { FieldChipElement } from './field-chip'
import { FieldLineElement } from './field-line'
import { FieldMenuElement } from './field-menu'

export function defineFieldlineElements(): void {
  if (typeof customElements === 'undefined') {
    return
  }
  if (!customElements.get('field-menu')) {
    customElements.define('field-menu', FieldMenuElement)
  }
  if (!customElements.get('field-chip')) {
    customElements.define('field-chip', FieldChipElement)
  }
  if (!customElements.get('field-line')) {
    customElements.define('field-line', FieldLineElement)
  }
}
