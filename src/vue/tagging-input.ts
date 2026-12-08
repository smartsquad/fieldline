import { defineComponent, h, onBeforeUnmount, onMounted, ref, watch, type PropType } from 'vue'
import { ETaggingInputEvent, valueKey, type IChipSpec, type IFieldValue, type TFieldMode, type TSegment } from '../core'
import type { ITaggingInputOptions } from '../js/tagging-input'
import { mountTaggingInput, type ITaggingInputHandle } from '../js/mount'

function readOptions(props: {
  chips: readonly IChipSpec[]
  modelValue?: readonly TSegment[]
  mode: TFieldMode
  trigger: string
  placeholder: string
  disabled: boolean
  readonly: boolean
  maxChips?: number
  allowDuplicates: boolean
  pasteTokens: boolean
  renderChip?: ITaggingInputOptions['renderChip']
  renderMenuItem?: ITaggingInputOptions['renderMenuItem']
  renderMenuEmpty?: ITaggingInputOptions['renderMenuEmpty']
  renderGhost?: ITaggingInputOptions['renderGhost']
  serializeChip?: ITaggingInputOptions['serializeChip']
}): ITaggingInputOptions {
  return {
    chips: props.chips,
    mode: props.mode,
    trigger: props.trigger,
    placeholder: props.placeholder,
    disabled: props.disabled,
    readonly: props.readonly,
    maxChips: props.maxChips,
    allowDuplicates: props.allowDuplicates,
    pasteTokens: props.pasteTokens,
    renderChip: props.renderChip,
    renderMenuItem: props.renderMenuItem,
    renderMenuEmpty: props.renderMenuEmpty,
    renderGhost: props.renderGhost,
    serializeChip: props.serializeChip,
    ...(props.modelValue ? { value: props.modelValue } : {}),
  }
}

export const TaggingInput = defineComponent({
  name: 'TaggingInput',
  props: {
    chips: { type: Array as PropType<readonly IChipSpec[]>, default: () => [] },
    modelValue: { type: Array as PropType<readonly TSegment[] | undefined>, default: undefined },
    mode: { type: String as PropType<TFieldMode>, default: 'textarea' },
    trigger: { type: String, default: '@' },
    placeholder: { type: String, default: '' },
    disabled: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    maxChips: { type: Number, default: undefined },
    allowDuplicates: { type: Boolean, default: true },
    pasteTokens: { type: Boolean, default: true },
    renderChip: { type: Function as PropType<ITaggingInputOptions['renderChip']>, default: undefined },
    renderMenuItem: { type: Function as PropType<ITaggingInputOptions['renderMenuItem']>, default: undefined },
    renderMenuEmpty: { type: Function as PropType<ITaggingInputOptions['renderMenuEmpty']>, default: undefined },
    renderGhost: { type: Function as PropType<ITaggingInputOptions['renderGhost']>, default: undefined },
    serializeChip: { type: Function as PropType<ITaggingInputOptions['serializeChip']>, default: undefined },
  },
  emits: [...Object.values(ETaggingInputEvent), 'update:modelValue'],
  setup(props, { emit, expose }) {
    const host = ref<HTMLElement | null>(null)
    let handle: ITaggingInputHandle | undefined

    onMounted(() => {
      if (!host.value) {
        return
      }
      handle = mountTaggingInput(host.value, readOptions(props))
      expose({
        element: handle.element,
        command: handle.command,
        getValue: handle.getValue,
      })
      for (const name of Object.values(ETaggingInputEvent)) {
        handle.element.addEventListener(name, (event) => {
          const detail = (event as CustomEvent<{ value?: IFieldValue }>).detail
          emit(name, detail)
          if (name === ETaggingInputEvent.input && detail?.value) {
            emit('update:modelValue', detail.value.segments)
          }
        })
      }
    })

    watch(
      () => readOptions(props),
      (options) => {
        if (!handle || !options.value) {
          handle?.update(options)
          return
        }
        if (valueKey(options.value) === valueKey(handle.getValue().segments)) {
          const { value: _value, ...rest } = options
          handle.update(rest)
          return
        }
        handle.update(options)
      },
      { deep: true },
    )

    onBeforeUnmount(() => {
      handle?.destroy()
      handle = undefined
    })

    return () => h('div', { ref: host })
  },
})
