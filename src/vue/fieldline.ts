import { defineComponent, h, onBeforeUnmount, onMounted, ref, watch, type PropType } from 'vue'
import { EFieldlineEvent, valueKey, type IChipSpec, type IFieldValue, type TFieldMode, type TSegment } from '../core'
import type { IFieldlineOptions } from '../js/field-line'
import { mountFieldline, type IFieldlineHandle } from '../js/mount'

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
  renderChip?: IFieldlineOptions['renderChip']
  renderMenuItem?: IFieldlineOptions['renderMenuItem']
  renderMenuEmpty?: IFieldlineOptions['renderMenuEmpty']
  renderGhost?: IFieldlineOptions['renderGhost']
  serializeChip?: IFieldlineOptions['serializeChip']
}): IFieldlineOptions {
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

export const Fieldline = defineComponent({
  name: 'Fieldline',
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
    renderChip: { type: Function as PropType<IFieldlineOptions['renderChip']>, default: undefined },
    renderMenuItem: { type: Function as PropType<IFieldlineOptions['renderMenuItem']>, default: undefined },
    renderMenuEmpty: { type: Function as PropType<IFieldlineOptions['renderMenuEmpty']>, default: undefined },
    renderGhost: { type: Function as PropType<IFieldlineOptions['renderGhost']>, default: undefined },
    serializeChip: { type: Function as PropType<IFieldlineOptions['serializeChip']>, default: undefined },
  },
  emits: [...Object.values(EFieldlineEvent), 'update:modelValue'],
  setup(props, { emit, expose }) {
    const host = ref<HTMLElement | null>(null)
    let handle: IFieldlineHandle | undefined

    onMounted(() => {
      if (!host.value) {
        return
      }
      handle = mountFieldline(host.value, readOptions(props))
      expose({
        element: handle.element,
        command: handle.command,
        getValue: handle.getValue,
      })
      for (const name of Object.values(EFieldlineEvent)) {
        handle.element.addEventListener(name, (event) => {
          const detail = (event as CustomEvent<{ value?: IFieldValue }>).detail
          emit(name, detail)
          if (name === EFieldlineEvent.input && detail?.value) {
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
