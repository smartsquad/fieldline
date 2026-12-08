# Menu

Typing the trigger opens `tagging-menu`. The default trigger is `@`. The query is the run of non-whitespace after the trigger. A space ends it, and the menu closes.

The trigger matches at the start of the text before the caret, or after a character that is not a letter, number, underscore, or hyphen. `email@host` does not open the menu. `(@owner` does. A longer trigger such as `[[` works the same way.

## Keys

Focus stays in the field.

| Key | Action |
| --- | --- |
| ArrowDown, ArrowUp | Move the highlighted row. |
| Enter, Tab | Insert the highlighted row and delete the trigger plus the query. |
| Escape | Close the menu and leave the typed trigger in the draft. |
| Backspace | Edits the query. The list follows. |

The field sets `aria-expanded`, `aria-controls`, and `aria-activedescendant` on the editable surface. The menu is a `listbox`. Each row is an `option`.

## What the list contains

With no override, the list is `filterChips(chips, query)`. Disabled chips are omitted. The match is case-insensitive against the label, id, group, description, and keywords.

Empty query, just `@`, lists every enabled chip.

Groups follow the catalog. Chips with no `group` come first, under no heading. Later groups follow first-seen order. Put a group's chips next to each other in the catalog if you want one heading.

## Replace the rows

`tagging-input-menu-query` fires with `{ query, items }` every time the list is about to render. Call `setMenuItems` from that listener when the rows should come from somewhere else. The override sticks until the next query capture, which clears it, so set it again on each query.

```ts
field.addEventListener('tagging-input-menu-query', (event) => {
  const query = event.detail.query
  field.command('setMenuItems', remote.filter((row) => row.label.includes(query)))
})
```

An async search can call `setMenuItems` when the response arrives. The first paint is the local filter. The next call replaces it.

`tagging-input-before-menu-open` is cancelable and fires only when the menu goes from closed to open. `tagging-input-menu-open`, `tagging-input-menu-highlight`, `tagging-input-menu-select`, and `tagging-input-menu-close` follow the gesture. `tagging-input-trigger` fires when a typed trigger opens or updates the menu, with `{ trigger, query }`.

## Open it yourself

```ts
field.command('openMenu')
field.command('openMenu', 'us')
field.command('moveMenu', 1)
field.command('selectSuggestion', 'user')
field.command('closeMenu')
```

`openMenu()` with no argument reads the caret. `openMenu('us')` shows that query and, on select, inserts at the caret because there is no trigger range to delete.

`selectSuggestion` still checks `maxChips`, `allowDuplicates`, `tagging-input-before-menu-select`, and `tagging-input-before-chip-insert`.

## Custom rows

`renderMenuItem` receives `{ spec, query, active }` and returns the row. `renderMenuEmpty` receives the query and returns the empty state. The default empty line is `No matches for "<query>"`, or `No tags` when the query is empty.

```ts
mountTaggingInput(host, {
  chips,
  renderMenuItem({ spec, active }) {
    const row = document.createElement('div')
    row.className = active ? 'tagging-menu-item is-active' : 'tagging-menu-item'
    row.dataset.chipId = spec.id
    row.textContent = spec.label
    row.setAttribute('role', 'option')
    return row
  },
})
```

Keep `data-chip-id` on the row. The menu selects by that attribute.

The menu is positioned `fixed` under the caret, and flips above the line when it would leave the viewport.

Next: [commands](/guide/commands) and [events](/guide/events).
