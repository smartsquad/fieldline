<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import type { IChipSpec, IFieldlineHandle } from '../../../../src/js/index'

const props = defineProps<{ compact?: boolean }>()

const EChips: readonly IChipSpec[] = [
  { id: 'user', label: 'User', group: 'People', keywords: ['person'] },
  { id: 'date', label: 'Date', group: 'Time' },
  { id: 'amount', label: 'Amount', group: 'Money' },
  { id: 'status', label: 'Status', group: 'Work' },
  { id: 'project', label: 'Project', group: 'Work' },
  { id: 'owner', label: 'Owner', group: 'People' },
]

const ESeed = 'Send the invoice to {{user}} before {{date}}.\nMark {{amount}} as {{status}} once it clears.'

const root = ref<HTMLElement | null>(null)
const draftHost = ref<HTMLElement | null>(null)
const lineHost = ref<HTMLElement | null>(null)
const palette = ref<HTMLElement | null>(null)
const draftTemplate = ref('')
const lineTemplate = ref('')
const lastEvent = ref('Ready')

let draft: IFieldlineHandle | undefined
let line: IFieldlineHandle | undefined
let alive = true

function paint(): void {
  draftTemplate.value = draft?.getValue().template ?? ''
  lineTemplate.value = line?.getValue().template ?? ''
}

function watch(handle: IFieldlineHandle, names: readonly string[]): void {
  for (const name of names) {
    handle.element.addEventListener(name, () => {
      lastEvent.value = name
      paint()
    })
  }
}

onMounted(async () => {
  if (!draftHost.value || !palette.value) {
    return
  }
  const { EFieldlineEvent, defineFieldlineElements, mountFieldline } = await import('../../../../src/js/index')
  if (!alive || !draftHost.value || !palette.value) {
    return
  }
  const names = [
    EFieldlineEvent.input,
    EFieldlineEvent.chipInsert,
    EFieldlineEvent.chipRemove,
    EFieldlineEvent.chipMove,
    EFieldlineEvent.menuOpen,
    EFieldlineEvent.menuSelect,
    EFieldlineEvent.dragStart,
    EFieldlineEvent.dragEnd,
    EFieldlineEvent.reject,
  ]
  defineFieldlineElements()
  draft = mountFieldline(draftHost.value, {
    chips: EChips,
    mode: 'textarea',
    trigger: '@',
    placeholder: 'Write, or type @',
    template: ESeed,
  })
  watch(draft, names)
  if (!props.compact && lineHost.value) {
    line = mountFieldline(lineHost.value, {
      chips: EChips,
      mode: 'input',
      trigger: '@',
      placeholder: 'Assign to @owner',
    })
    watch(line, names)
  }
  for (const spec of EChips) {
    const chip = document.createElement('field-chip')
    chip.setAttribute('source', '')
    chip.setAttribute('chip-id', spec.id)
    chip.setAttribute('label', spec.label)
    palette.value.append(chip)
  }
  draft.element.editor.focus()
  paint()
})

onBeforeUnmount(() => {
  alive = false
  draft?.destroy()
  line?.destroy()
  draft = undefined
  line = undefined
})
</script>

<template>
  <div ref="root" class="fl-live" :class="{ 'is-compact': compact }">
    <p class="fl-live-kicker">Textarea</p>
    <div ref="draftHost" class="fl-live-host"></div>
    <div ref="palette" class="fl-live-palette" aria-label="Chips"></div>
    <template v-if="!compact">
      <p class="fl-live-kicker">Input</p>
      <div ref="lineHost" class="fl-live-host"></div>
      <p class="fl-live-kicker">Template</p>
      <pre class="fl-live-template">{{ draftTemplate }}</pre>
      <pre v-if="lineTemplate" class="fl-live-template">{{ lineTemplate }}</pre>
      <p class="fl-live-event">{{ lastEvent }}</p>
    </template>
  </div>
</template>
