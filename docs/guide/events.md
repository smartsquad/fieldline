# Events

Events bubble and are composed, so a listener on a parent hears them from `tagging-input` inside a shadow root. Detail objects are plain data. Cancel a `before-*` event to stop that action. The field then emits `tagging-input-reject` with `reason: 'cancelled'`.

```ts
field.addEventListener('tagging-input-before-chip-remove', (event) => {
  if (event.detail.chip.id === 'owner') {
    event.preventDefault()
  }
})
```

## Field

| Event | Cancel | Detail |
| --- | --- | --- |
| `tagging-input-ready` | no | `{ value }`, once, when the element connects |
| `tagging-input-input` | no | `{ value }`, after a change to the draft |
| `tagging-input-change` | no | `{ value }`, on blur, and on Enter in `input` mode |
| `tagging-input-focus` | no | `{ value }` |
| `tagging-input-blur` | no | `{ value }` |
| `tagging-input-paste` | no | `{ text }`, the plain text about to be inserted |
| `tagging-input-before-chip-insert` | yes | `{ chip }` |
| `tagging-input-chip-insert` | no | `{ chip, value }` |
| `tagging-input-before-chip-remove` | yes | `{ chip }` |
| `tagging-input-chip-remove` | no | `{ chip, value }` |
| `tagging-input-before-chip-move` | yes | `{ chip }` |
| `tagging-input-chip-move` | no | `{ chip, value }` |
| `tagging-input-drag-start` | no | `{ chip }` from the chip that was pressed |
| `tagging-input-drag-end` | no | `{ chip, x, y }` after a drop the field accepted |
| `tagging-input-drag-cancel` | no | `{ chip }` when a drag that had started is dropped outside |
| `tagging-input-before-menu-open` | yes | `{ query, items }` |
| `tagging-input-menu-open` | no | `{ query, items }` |
| `tagging-input-menu-query` | no | `{ query, items }`. Call `setMenuItems` here for a different list. |
| `tagging-input-menu-highlight` | no | `{ chip, query }` |
| `tagging-input-before-menu-select` | yes | `{ chip, id }` |
| `tagging-input-menu-select` | no | `{ chip, id, value }` |
| `tagging-input-menu-close` | no | `{ value }` |
| `tagging-input-trigger` | no | `{ trigger, query }` |
| `tagging-input-reject` | no | `{ reason, value }` |
| `tagging-input-command` | no | `{ command, args, result, internal? }` |

`value` is always `{ segments, template, text }`.

`tagging-input-input` fires for typing, commands, drag, paste, undo, and redo. `tagging-input-change` is the committed moment: leaving the field, or pressing Enter in a single-line field. A React or Vue binding that only mirrors keystrokes should listen to `tagging-input-input`.

## Chip

`tagging-input-chip-remove` also fires from `requestRemove()` on a palette `tagging-chip`, with `{ chip }` set to the spec, and the node stays. Inside a field, removal goes through `tagging-input-before-chip-remove` and `tagging-input-chip-remove` on the field.

Drag events are dispatched on the chip that received `pointerdown`, and they bubble. A listener on `document` sees them.

## Names

Import the map if you do not want string literals:

```ts
import { ETaggingInputEvent } from 'tagging-input'

field.addEventListener(ETaggingInputEvent.input, (event) => {
  event.detail.value.template
})
```

React's `onInput` and `onChange` props are these two events. Vue re-emits every name in the table, plus `update:modelValue` from `tagging-input-input`. Svelte's `bind:value` reads the same event. For the rest of the table, take the element from `onReady` or from the component expose and listen there.

The [command list](/guide/commands) is the other half of the control surface. [Customize](/guide/customize) covers views and tokens.
