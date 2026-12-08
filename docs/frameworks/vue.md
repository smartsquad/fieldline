# Vue

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Fieldline } from 'fieldline/vue'
import type { TSegment } from 'fieldline'

const chips = [
  { id: 'user', label: 'User' },
  { id: 'date', label: 'Date' },
]

const segments = ref<TSegment[]>([])

function onReady(handle: { command: (name: string, ...args: unknown[]) => unknown }) {
  handle.command('loadTemplate', 'Send this to {{user}}.')
}
</script>

<template>
  <Fieldline
    v-model="segments"
    mode="textarea"
    trigger="@"
    :chips="chips"
    placeholder="Write, or type @"
    @ready="onReady"
    @fieldline-change="onChange"
  />
</template>
```

`v-model` is the segment list, updated from `fieldline-input`. The component also emits every [event](/guide/events) by its name, with the event detail as the payload.

Props match `mountFieldline`: `chips`, `mode`, `trigger`, `placeholder`, `disabled`, `readonly`, `maxChips`, `allowDuplicates`, `pasteTokens`, and the render hooks.

The component exposes `element`, `command`, and `getValue` on the template ref:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Fieldline } from 'fieldline/vue'

const field = ref<{ command: (name: string, ...args: unknown[]) => unknown } | null>(null)
</script>

<template>
  <Fieldline ref="field" :chips="chips" />
</template>
```

Call `field.value?.command('openMenu')` after mount.

Vue 3.4 and later. The binding does not render the draft with Vue's virtual DOM.
