# Events

Events bubble and are composed, so a listener on a parent hears them from `field-line` inside a shadow root. Detail objects are plain data. Cancel a `before-*` event to stop that action. The field then emits `fieldline-reject` with `reason: 'cancelled'`.

```ts
field.addEventListener('fieldline-before-chip-remove', (event) => {
  if (event.detail.chip.id === 'owner') {
    event.preventDefault()
  }
})
```

## Field

| Event | Cancel | Detail |
| --- | --- | --- |
| `fieldline-ready` | no | `{ value }`, once, when the element connects |
| `fieldline-input` | no | `{ value }`, after a change to the draft |
| `fieldline-change` | no | `{ value }`, on blur, and on Enter in `input` mode |
| `fieldline-focus` | no | `{ value }` |
| `fieldline-blur` | no | `{ value }` |
| `fieldline-paste` | no | `{ text }`, the plain text about to be inserted |
| `fieldline-before-chip-insert` | yes | `{ chip }` |
| `fieldline-chip-insert` | no | `{ chip, value }` |
| `fieldline-before-chip-remove` | yes | `{ chip }` |
| `fieldline-chip-remove` | no | `{ chip, value }` |
| `fieldline-before-chip-move` | yes | `{ chip }` |
| `fieldline-chip-move` | no | `{ chip, value }` |
| `fieldline-drag-start` | no | `{ chip }` from the chip that was pressed |
| `fieldline-drag-end` | no | `{ chip, x, y }` after a drop the field accepted |
| `fieldline-drag-cancel` | no | `{ chip }` when a drag that had started is dropped outside |
| `fieldline-before-menu-open` | yes | `{ query, items }` |
| `fieldline-menu-open` | no | `{ query, items }` |
| `fieldline-menu-query` | no | `{ query, items }`. Call `setMenuItems` here for a different list. |
| `fieldline-menu-highlight` | no | `{ chip, query }` |
| `fieldline-before-menu-select` | yes | `{ chip, id }` |
| `fieldline-menu-select` | no | `{ chip, id, value }` |
| `fieldline-menu-close` | no | `{ value }` |
| `fieldline-trigger` | no | `{ trigger, query }` |
| `fieldline-reject` | no | `{ reason, value }` |
| `fieldline-command` | no | `{ command, args, result, internal? }` |

`value` is always `{ segments, template, text }`.

`fieldline-input` fires for typing, commands, drag, paste, undo, and redo. `fieldline-change` is the committed moment: leaving the field, or pressing Enter in a single-line field. A React or Vue binding that only mirrors keystrokes should listen to `fieldline-input`.

## Chip

`fieldline-chip-remove` also fires from `requestRemove()` on a palette `field-chip`, with `{ chip }` set to the spec, and the node stays. Inside a field, removal goes through `fieldline-before-chip-remove` and `fieldline-chip-remove` on the field.

Drag events are dispatched on the chip that received `pointerdown`, and they bubble. A listener on `document` sees them.

## Names

Import the map if you do not want string literals:

```ts
import { EFieldlineEvent } from 'fieldline'

field.addEventListener(EFieldlineEvent.input, (event) => {
  event.detail.value.template
})
```

React's `onInput` and `onChange` props are these two events. Vue re-emits every name in the table, plus `update:modelValue` from `fieldline-input`. Svelte's `bind:value` reads the same event. For the rest of the table, take the element from `onReady` or from the component expose and listen there.

The [command list](/guide/commands) is the other half of the control surface. [Customize](/guide/customize) covers views and tokens.
