<script lang="ts">
  import { onMount } from 'svelte'
  import { mountFieldline, valueKey } from 'fieldline'
  import type {
    IChipSpec,
    IFieldlineHandle,
    IFieldlineOptions,
    IFieldValue,
    TFieldMode,
    TSegment,
  } from 'fieldline'

  let {
    value = $bindable<readonly TSegment[] | undefined>(undefined),
    chips = [],
    mode = 'textarea',
    trigger = '@',
    placeholder = '',
    disabled = false,
    readonly = false,
    maxChips = undefined,
    allowDuplicates = true,
    pasteTokens = true,
    renderChip,
    renderMenuItem,
    renderMenuEmpty,
    renderGhost,
    serializeChip,
    onReady,
  }: {
    value?: readonly TSegment[]
    chips?: readonly IChipSpec[]
    mode?: TFieldMode
    trigger?: string
    placeholder?: string
    disabled?: boolean
    readonly?: boolean
    maxChips?: number | null
    allowDuplicates?: boolean
    pasteTokens?: boolean
    renderChip?: IFieldlineOptions['renderChip']
    renderMenuItem?: IFieldlineOptions['renderMenuItem']
    renderMenuEmpty?: IFieldlineOptions['renderMenuEmpty']
    renderGhost?: IFieldlineOptions['renderGhost']
    serializeChip?: IFieldlineOptions['serializeChip']
    onReady?: (handle: IFieldlineHandle) => void
  } = $props()

  let host: HTMLDivElement | undefined = $state()
  let ready = $state(false)
  let handle: IFieldlineHandle | undefined

  function options(): IFieldlineOptions {
    const current = handle?.getValue().segments
    const next = value
    const changed = next !== undefined && (!current || valueKey(next) !== valueKey(current))
    return {
      chips,
      mode,
      trigger,
      placeholder,
      disabled,
      readonly,
      maxChips,
      allowDuplicates,
      pasteTokens,
      renderChip,
      renderMenuItem,
      renderMenuEmpty,
      renderGhost,
      serializeChip,
      ...(changed && next ? { value: next } : {}),
    }
  }

  onMount(() => {
    if (!host) {
      return
    }
    const mounted = mountFieldline(host, {
      chips,
      mode,
      trigger,
      placeholder,
      disabled,
      readonly,
      maxChips,
      allowDuplicates,
      pasteTokens,
      renderChip,
      renderMenuItem,
      renderMenuEmpty,
      renderGhost,
      serializeChip,
      ...(value ? { value } : {}),
    })
    handle = mounted
    ready = true
    onReady?.(mounted)
    const onInput = (event: Event) => {
      const detail = (event as CustomEvent<{ value: IFieldValue }>).detail
      value = detail.value.segments
    }
    mounted.element.addEventListener('fieldline-input', onInput)
    return () => {
      mounted.element.removeEventListener('fieldline-input', onInput)
      mounted.destroy()
      handle = undefined
      ready = false
    }
  })

  $effect(() => {
    if (!ready || !handle) {
      return
    }
    handle.update(options())
  })
</script>

<div bind:this={host}></div>
