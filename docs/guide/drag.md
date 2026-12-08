# Drag and drop

A pointer drag starts on `tagging-chip`. Six pixels of travel turns the press into a drag. A shorter press on a palette chip inserts it into the field that last had focus, or the first `tagging-input` on the page when none has. A short press on a chip already in the draft does nothing.

## Palette

```html
<div id="palette"></div>
<div id="draft"></div>
<script type="module">
  import { mountTaggingInput } from 'tagging-input'

  const chips = [
    { id: 'user', label: 'User' },
    { id: 'date', label: 'Date' },
  ]

  mountTaggingInput(document.querySelector('#draft'), { chips, mode: 'textarea' })

  const palette = document.querySelector('#palette')
  for (const spec of chips) {
    const chip = document.createElement('tagging-chip')
    chip.setAttribute('source', '')
    chip.setAttribute('chip-id', spec.id)
    chip.setAttribute('label', spec.label)
    palette.append(chip)
  }
</script>
```

The ghost follows the pointer. It gains `is-armed` when the point maps to a caret inside a field. Dropping there inserts or moves. Dropping outside the field cancels the drag and leaves the draft as it was.

`tagging-input-drag-start`, `tagging-input-drag-end`, and `tagging-input-drag-cancel` bubble from the chip that started the gesture.

## Move inside the draft

Dragging a placed chip removes it from the old point and inserts the same node at the drop, so `instanceId` does not change. The field dispatches `tagging-input-before-chip-move`, which you can cancel, then `tagging-input-chip-move`.

`draggable: false` on the spec ignores the gesture. The remove button does not start a drag.

## Native drag

`tagging-chip` is also `draggable`. The payload mime type is `application/x-tagging-input+json`:

```ts
interface IDragPayload {
  id: string
  label: string
  instanceId?: string
  data?: Record<string, string>
  source: 'palette' | 'field'
  removable?: boolean
  draggable?: boolean
}
```

Any element can start a drag with that mime. The field accepts it on drop. When `instanceId` belongs to a chip already in that field, the drop is a move. Otherwise it inserts a new chip.

```ts
import { EDragMime } from 'tagging-input'

source.addEventListener('dragstart', (event) => {
  const payload = { id: 'user', label: 'User', source: 'palette' }
  event.dataTransfer?.setData(EDragMime, JSON.stringify(payload))
})
```

## Command

`moveChip` uses a caret in the current segment list. `segment` is the index. In a text segment, `offset` is a character index. On a chip, `0` is before it and `1` is after it.

```ts
field.command('moveChip', {
  instanceId,
  to: { segment: 0, offset: 0 },
})
```

The caret is the point while the chip is still in the draft. A private marker holds that point so removing the chip cannot lose it.

`renderGhost` replaces the floating node. It receives the chip spec and should return one element. The field adds the `tagging-ghost` class.

Back to [chips](/guide/chips), or on to the [menu](/guide/menu).
