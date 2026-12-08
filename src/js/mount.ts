import type { IFieldValue, TSegment } from '../core/types'
import { defineTaggingInputElements } from './elements'
import type { TaggingInputElement, ITaggingInputOptions } from './tagging-input'

export interface ITaggingInputHandle {
  element: TaggingInputElement
  destroy: () => void
  getValue: () => IFieldValue
  setValue: (segments: readonly TSegment[]) => void
  update: (options: ITaggingInputOptions) => void
  command: (name: string, ...args: unknown[]) => unknown
}

export function mountTaggingInput(target: HTMLElement, options: ITaggingInputOptions = {}): ITaggingInputHandle {
  defineTaggingInputElements()
  const existing = target.localName === 'tagging-input' ? (target as TaggingInputElement) : null
  const element = existing ?? (document.createElement('tagging-input') as TaggingInputElement)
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
