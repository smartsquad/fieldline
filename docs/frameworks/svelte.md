# Svelte

The Svelte entry point is a Svelte 5 component. Your bundler compiles it. The package exports it on the `svelte` condition.

```svelte
<script lang="ts">
  import TaggingInput from 'tagging-input/svelte'
  import type { IChipSpec, TSegment } from 'tagging-input'

  const chips: IChipSpec[] = [
    { id: 'user', label: 'User' },
    { id: 'date', label: 'Date' },
  ]

  let segments = $state<readonly TSegment[] | undefined>(undefined)
</script>

<TaggingInput bind:value={segments} {chips} mode="textarea" trigger="@" placeholder="Write, or type @" />
```

`bind:value` is the segment list. The component writes it from `tagging-input-input` and writes it back into the field only when the lists differ.

Props: `chips`, `mode`, `trigger`, `placeholder`, `disabled`, `readonly`, `maxChips`, `allowDuplicates`, `pasteTokens`, `renderChip`, `renderMenuItem`, `renderMenuEmpty`, `renderGhost`, `serializeChip`, `onReady`.

```svelte
<script lang="ts">
  import TaggingInput from 'tagging-input/svelte'
  import type { ITaggingInputHandle } from 'tagging-input'

  let handle = $state<ITaggingInputHandle | undefined>()
</script>

<TaggingInput
  {chips}
  onReady={(next) => {
    handle = next
    next.command('loadTemplate', 'Hello {{user}}')
  }}
/>
```

`onReady` receives the same handle as `mountTaggingInput`. Listen on `handle.element` for the events that are not `bind:value`.

If you would rather skip the component, import `tagging-input` and call `mountTaggingInput` from `onMount`. That path has no Svelte peer. The component file does, because Svelte compiles it.

Svelte 5. The component uses `$props`, `$bindable`, `$state`, and `$effect`.
