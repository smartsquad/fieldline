import type { IFieldValue, TSegment } from '../core/types'
import { defineFieldlineElements } from './elements'
import type { FieldLineElement, IFieldlineOptions } from './field-line'

export interface IFieldlineHandle {
  element: FieldLineElement
  destroy: () => void
  getValue: () => IFieldValue
  setValue: (segments: readonly TSegment[]) => void
  update: (options: IFieldlineOptions) => void
  command: (name: string, ...args: unknown[]) => unknown
}

export function mountFieldline(target: HTMLElement, options: IFieldlineOptions = {}): IFieldlineHandle {
  defineFieldlineElements()
  const existing = target.localName === 'field-line' ? (target as FieldLineElement) : null
  const element = existing ?? (document.createElement('field-line') as FieldLineElement)
  if (!existing) {
    target.replaceChildren(element)
  }
  element.configure(options)
  return {
    element,
    destroy() {
      if (existing) {
        element.setValue([], { history: false, emit: false })
        return
      }
      element.remove()
    },
    getValue: () => element.getValue(),
    setValue: (segments) => {
      element.setValue(segments, { history: true })
    },
    update: (next) => {
      element.configure(next)
    },
    command: (name, ...args) => element.command(name, ...args),
  }
}
