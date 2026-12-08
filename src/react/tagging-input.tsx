import { useLayoutEffect, useRef, type ReactElement, type Ref } from 'react'
import { valueKey, type IFieldValue } from '../core'
import type { ITaggingInputOptions } from '../js/tagging-input'
import { mountTaggingInput, type ITaggingInputHandle } from '../js/mount'

export interface ITaggingInputProps extends ITaggingInputOptions {
  className?: string
  fieldRef?: Ref<ITaggingInputHandle | null>
  onReady?: (handle: ITaggingInputHandle) => void
  onInput?: (value: IFieldValue) => void
  onChange?: (value: IFieldValue) => void
  onReject?: (reason: string) => void
}

export function TaggingInput({
  className,
  fieldRef,
  onReady,
  onInput,
  onChange,
  onReject,
  value,
  chips,
  template,
  mode,
  trigger,
  placeholder,
  disabled,
  readonly,
  maxChips,
  allowDuplicates,
  pasteTokens,
  serializeChip,
  renderChip,
  renderMenuItem,
  renderMenuEmpty,
  renderGhost,
}: ITaggingInputProps): ReactElement {
  const hostRef = useRef<HTMLDivElement>(null)
  const handleRef = useRef<ITaggingInputHandle | null>(null)
  const onReadyRef = useRef(onReady)
  const onInputRef = useRef(onInput)
  const onChangeRef = useRef(onChange)
  const onRejectRef = useRef(onReject)
  onReadyRef.current = onReady
  onInputRef.current = onInput
  onChangeRef.current = onChange
  onRejectRef.current = onReject

  useLayoutEffect(() => {
    const host = hostRef.current
    if (!host) {
      return
    }
    const handle = mountTaggingInput(host, {
      value,
      chips,
      template,
      mode,
      trigger,
      placeholder,
      disabled,
      readonly,
      maxChips,
      allowDuplicates,
      pasteTokens,
      serializeChip,
      renderChip,
      renderMenuItem,
      renderMenuEmpty,
      renderGhost,
    })
    handleRef.current = handle
    assignRef(fieldRef, handle)
    onReadyRef.current?.(handle)
    const onFieldInput = (event: Event) => {
      const detail = (event as CustomEvent<{ value: IFieldValue }>).detail
      onInputRef.current?.(detail.value)
    }
    const onFieldChange = (event: Event) => {
      const detail = (event as CustomEvent<{ value: IFieldValue }>).detail
      onChangeRef.current?.(detail.value)
    }
    const onFieldReject = (event: Event) => {
      const detail = (event as CustomEvent<{ reason: string }>).detail
      onRejectRef.current?.(detail.reason)
    }
    handle.element.addEventListener('tagging-input-input', onFieldInput)
    handle.element.addEventListener('tagging-input-change', onFieldChange)
    handle.element.addEventListener('tagging-input-reject', onFieldReject)
    return () => {
      handle.element.removeEventListener('tagging-input-input', onFieldInput)
      handle.element.removeEventListener('tagging-input-change', onFieldChange)
      handle.element.removeEventListener('tagging-input-reject', onFieldReject)
      assignRef(fieldRef, null)
      handle.destroy()
      handleRef.current = null
    }
  }, [])

  useLayoutEffect(() => {
    const handle = handleRef.current
    if (!handle) {
      return
    }
    const currentKey = valueKey(handle.getValue().segments)
    const nextKey = value ? valueKey(value) : ''
    handle.update({
      chips,
      template: value ? undefined : template,
      mode,
      trigger,
      placeholder,
      disabled,
      readonly,
      maxChips,
      allowDuplicates,
      pasteTokens,
      serializeChip,
      renderChip,
      renderMenuItem,
      renderMenuEmpty,
      renderGhost,
      ...(value && nextKey !== currentKey ? { value } : {}),
    })
  }, [
    chips,
    template,
    mode,
    trigger,
    placeholder,
    disabled,
    readonly,
    maxChips,
    allowDuplicates,
    pasteTokens,
    serializeChip,
    renderChip,
    renderMenuItem,
    renderMenuEmpty,
    renderGhost,
    value,
  ])

  return <div ref={hostRef} className={className} />
}

function assignRef(fieldRef: Ref<ITaggingInputHandle | null> | undefined, handle: ITaggingInputHandle | null): void {
  if (!fieldRef) {
    return
  }
  if (typeof fieldRef === 'function') {
    fieldRef(handle)
    return
  }
  fieldRef.current = handle
}
