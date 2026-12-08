# Chips

A catalog chip is an `IChipSpec`. A placed chip is an `IChipSegment`: the same id and label, plus an `instanceId`.

## Catalog

```ts
const chips = [
  {
    id: 'user',
    label: 'User',
    group: 'People',
    keywords: ['person', 'assignee'],
    description: 'The account that receives the draft',
    data: { source: 'directory' },
  },
  { id: 'date', label: 'Date', group: 'Time', disabled: true },
]
```

| Field | Effect |
| --- | --- |
| `id` | Token id. The default template writes <code v-pre>{{id}}</code>. |
| `label` | Visible text. Also used by the menu search. |
| `group` | Heading in the menu. Chips with no group share one untitled list, and that list leads. |
| `keywords` | Extra search text. |
| `description` | Second line on the default menu row. |
| `data` | String pairs stored on the chip and on the drag payload. |
| `removable` | `false` hides the remove button. `removeChip` still works. |
| `draggable` | `false` ignores pointer and native drags. |
| `disabled` | Left out of the menu. `insertChip` can still place it. |

`data` values are strings. Keep richer records in your own map, keyed by `id` or `instanceId`.

Pass the list to `mountTaggingInput`, or assign `field.chips`, or call `command('setChips', chips)`.

A JSON `chips` attribute works without a build step:

```html
<tagging-input chips='[{"id":"user","label":"User"}]'></tagging-input>
```

Invalid JSON leaves the catalog empty.

## Default view

The default chip is a label and, when `removable` is not `false`, a remove button. The button's accessible name is `Remove ${label}`.

Palette chips are the same element with the `source` attribute. They do not show a remove button unless you set `removable`.

```html
<tagging-chip source chip-id="user" label="User"></tagging-chip>
```

`TaggingChipElement.fromSpec(spec, true)` builds that node. `toSpec()` reads it back. `requestRemove()` asks the enclosing `tagging-input` to drop a placed chip. On a palette chip it dispatches `tagging-input-chip-remove` and leaves the node in place.

## Custom view

`renderChip` replaces the inner view. The outer `tagging-chip` still owns dragging and the instance id. Append `createDefaultChipView(api)` when you only need to wrap the default, or build your own node and call `api.requestRemove` from your control.

```ts
import { createDefaultChipView, mountTaggingInput } from 'tagging-input'

mountTaggingInput(host, {
  chips,
  renderChip(api) {
    const view = createDefaultChipView(api)
    view.dataset.kind = api.spec.id
    return view
  },
})
```

`defineChipRenderer` returns the function you pass it. Use it when you want a named export for the same hook.

Utilities that do not mount an editor live at `tagging-input/utilities`: `createDefaultChipView`, `filterChips`, `parseTemplate`, `segmentsToTemplate`, `writeChipDataset`.

## Limits

`maxChips` rejects another insert once the draft holds that many chips. The field dispatches `tagging-input-reject` with `reason: 'max-chips'`.

`allowDuplicates: false` rejects a second chip with the same `id`. The reason is `duplicate`. A duplicate is reported before the max, when both would apply.

Listen for `tagging-input-before-chip-insert` and call `preventDefault()` to block one insert. The reason is then `cancelled`.

Next: [drag a chip in](/guide/drag), or open the [menu](/guide/menu).
