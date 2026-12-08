# Commands

Every mutation the keyboard can do is also a command. Call it on the element, or dispatch `tagging-input-command` and read `detail.result` after `dispatchEvent` returns.

```ts
const chip = field.command('insertChip', { id: 'user', label: 'User' })

const event = new CustomEvent('tagging-input-command', {
  detail: {
    command: 'removeChip',
    args: [chip.instanceId],
  },
})
field.dispatchEvent(event)
```

`command()` also dispatches `tagging-input-command` with `detail.internal: true` so observers can see it. That dispatch does not run the command a second time.

Calling `command` while the field is `disabled` or `readonly` rejects the edit. `setValue` and `loadTemplate` still write, so a host can show a draft the person cannot change.

## Catalog

| Command | Arguments | Returns |
| --- | --- | --- |
| `focus` | | `true` |
| `blur` | | `true` |
| `getValue` | | `{ segments, template, text }` |
| `setValue` | `TSegment[]` | the value |
| `loadTemplate` | template string | the value |
| `insertChip` | `IChipSpec`, optional `ICaret` | the placed chip, or `null` |
| `removeChip` | `instanceId` | `boolean` |
| `moveChip` | `{ instanceId, to? }` | `boolean` |
| `insertText` | string, optional `ICaret` | the value |
| `deleteSelection` | | `boolean` |
| `openMenu` | optional query string | whether the menu is open |
| `closeMenu` | | `true` |
| `moveMenu` | delta, default `1` | the highlighted spec, or `null` |
| `selectSuggestion` | chip `id` | the placed chip, or `null` |
| `setMenuItems` | `IChipSpec[]` | the list now shown |
| `setChips` | `IChipSpec[]` | the catalog |
| `setTrigger` | string | the trigger |
| `setMode` | `'input'` or `'textarea'` | the mode |
| `setPlaceholder` | string | the placeholder |
| `clear` | | the empty value |
| `undo` | | `boolean` |
| `redo` | | `boolean` |
| `selectAll` | | `true` |

An unknown name dispatches `tagging-input-reject` with `reason: 'unknown-command'` and returns `null`.

## Carets

```ts
interface ICaret {
  segment: number
  offset: number
}
```

Omit the caret and the command uses the selection inside the field, or the end when the selection is elsewhere. `segment === segments.length` is the end.

`insertText` in `input` mode turns newlines into spaces.

## History

Chip commands, typing, paste, undo, and redo share one stack of 100 snapshots. Ctrl+Z or Cmd+Z undoes. Ctrl+Shift+Z, Cmd+Shift+Z, and Ctrl+Y redo. The field handles those keys itself. The browser's contenteditable undo is not the stack you get back.

`setValue` from `configure` does not push a snapshot, so the first paint is not something the person can undo into an empty field. `command('setValue', segments)` does push.

## Reject reasons

`tagging-input-reject` carries `reason`:

| Reason | When |
| --- | --- |
| `max-chips` | The draft is already at `maxChips`. |
| `duplicate` | `allowDuplicates` is false and the id is already placed. |
| `readonly` | The `readonly` attribute is set. |
| `disabled` | The `disabled` attribute is set. |
| `unknown-command` | The command name is not in the table. |
| `unknown-chip` | `selectSuggestion` or `insertChip` got a spec the field cannot use. |
| `cancelled` | A `before-*` listener called `preventDefault()`. |

The same names are `ETaggingInputCommand` and `ERejectReason` on the `tagging-input` and `tagging-input/core` entries.

Pair this page with [events](/guide/events).
