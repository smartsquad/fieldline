<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import type { IChipSpec, ITaggingInputHandle } from '../../../../src/js/index'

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

let draft: ITaggingInputHandle | undefined
let line: ITaggingInputHandle | undefined
let alive = true

function paint(): void {
  draftTemplate.value = draft?.getValue().template ?? ''
  lineTemplate.value = line?.getValue().template ?? ''
}

function watch(handle: ITaggingInputHandle, names: readonly string[]): void {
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
  const { ETaggingInputEvent, defineTaggingInputElements, mountTaggingInput } = await import('../../../../src/js/index')
  if (!alive || !draftHost.value || !palette.value) {
    return
  }
  const names = [
    ETaggingInputEvent.input,
    ETaggingInputEvent.chipInsert,
    ETaggingInputEvent.chipRemove,
    ETaggingInputEvent.chipMove,
    ETaggingInputEvent.menuOpen,
    ETaggingInputEvent.menuSelect,
    ETaggingInputEvent.dragStart,
    ETaggingInputEvent.dragEnd,
    ETaggingInputEvent.reject,
  ]
  defineTaggingInputElements()
  draft = mountTaggingInput(draftHost.value, {
    chips: EChips,
    mode: 'textarea',
    trigger: '@',
    placeholder: 'Write, or type @',
    template: ESeed,
  })
  watch(draft, names)
  if (!props.compact && lineHost.value) {
    line = mountTaggingInput(lineHost.value, {
      chips: EChips,
      mode: 'input',
      trigger: '@',
      placeholder: 'Assign to @owner',
    })
    watch(line, names)
  }
  for (const spec of EChips) {
    const chip = document.createElement('tagging-chip')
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
  <div ref="root" class="tagging-live" :class="{ 'is-compact': compact }">
    <p class="tagging-live-kicker">Textarea</p>
    <div ref="draftHost" class="tagging-live-host"></div>
    <div ref="palette" class="tagging-live-palette" aria-label="Chips"></div>
    <template v-if="!compact">
      <p class="tagging-live-kicker">Input</p>
      <div ref="lineHost" class="tagging-live-host"></div>
      <p class="tagging-live-kicker">Template</p>
      <pre class="tagging-live-template">{{ draftTemplate }}</pre>
      <pre v-if="lineTemplate" class="tagging-live-template">{{ lineTemplate }}</pre>
      <p class="tagging-live-event">{{ lastEvent }}</p>
    </template>
  </div>
</template>
