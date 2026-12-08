import { useLayoutEffect, useRef, type ReactElement, type Ref } from 'react'
import { valueKey, type IFieldValue } from '../core'
import type { IFieldlineOptions } from '../js/field-line'
import { mountFieldline, type IFieldlineHandle } from '../js/mount'

export interface IFieldlineProps extends IFieldlineOptions {
  className?: string
  fieldRef?: Ref<IFieldlineHandle | null>
  onReady?: (handle: IFieldlineHandle) => void
  onInput?: (value: IFieldValue) => void
  onChange?: (value: IFieldValue) => void
  onReject?: (reason: string) => void
}

export function Fieldline({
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
}: IFieldlineProps): ReactElement {
  const hostRef = useRef<HTMLDivElement>(null)
  const handleRef = useRef<IFieldlineHandle | null>(null)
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
    const handle = mountFieldline(host, {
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
    handle.element.addEventListener('fieldline-input', onFieldInput)
    handle.element.addEventListener('fieldline-change', onFieldChange)
    handle.element.addEventListener('fieldline-reject', onFieldReject)
    return () => {
      handle.element.removeEventListener('fieldline-input', onFieldInput)
      handle.element.removeEventListener('fieldline-change', onFieldChange)
      handle.element.removeEventListener('fieldline-reject', onFieldReject)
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

function assignRef(fieldRef: Ref<IFieldlineHandle | null> | undefined, handle: IFieldlineHandle | null): void {
  if (!fieldRef) {
    return
  }
  if (typeof fieldRef === 'function') {
    fieldRef(handle)
    return
  }
  fieldRef.current = handle
}
