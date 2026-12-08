# Svelte

The Svelte entry point is a Svelte 5 component. Your bundler compiles it. The package exports it on the `svelte` condition.

```svelte
<script lang="ts">
  import Fieldline from 'fieldline/svelte'
  import type { IChipSpec, TSegment } from 'fieldline'

  const chips: IChipSpec[] = [
    { id: 'user', label: 'User' },
    { id: 'date', label: 'Date' },
  ]

  let segments = $state<readonly TSegment[] | undefined>(undefined)
</script>

<Fieldline bind:value={segments} {chips} mode="textarea" trigger="@" placeholder="Write, or type @" />
```

`bind:value` is the segment list. The component writes it from `fieldline-input` and writes it back into the field only when the lists differ.

Props: `chips`, `mode`, `trigger`, `placeholder`, `disabled`, `readonly`, `maxChips`, `allowDuplicates`, `pasteTokens`, `renderChip`, `renderMenuItem`, `renderMenuEmpty`, `renderGhost`, `serializeChip`, `onReady`.

```svelte
<script lang="ts">
  import Fieldline from 'fieldline/svelte'
  import type { IFieldlineHandle } from 'fieldline'

  let handle = $state<IFieldlineHandle | undefined>()
</script>

<Fieldline
  {chips}
  onReady={(next) => {
    handle = next
    next.command('loadTemplate', 'Hello {{user}}')
  }}
/>
```

`onReady` receives the same handle as `mountFieldline`. Listen on `handle.element` for the events that are not `bind:value`.

If you would rather skip the component, import `fieldline` and call `mountFieldline` from `onMount`. That path has no Svelte peer. The component file does, because Svelte compiles it.

Svelte 5. The component uses `$props`, `$bindable`, `$state`, and `$effect`.
