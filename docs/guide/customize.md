# Customize

The default chip, menu, and ghost are replaceable. CSS variables restyle them when the default view is enough.

## Variables

Set them on `field-line`. Palette chips read the palette pair. Placed chips read the chip pair.

| Variable | Default |
| --- | --- |
| `--fl-field-bg` | `#fffcf7` |
| `--fl-field-fg` | `#1c1915` |
| `--fl-field-border` | `#e3dcd0` |
| `--fl-field-radius` | `12px` |
| `--fl-min-height` | `2.75rem` |
| `--fl-caret` | `#1f7a4d` |
| `--fl-focus` | `rgb(31 122 77 / 0.18)` |
| `--fl-placeholder` | `#6d655c` |
| `--fl-chip-bg` | `#e5f3eb` |
| `--fl-chip-fg` | `#1f7a4d` |
| `--fl-chip-border` | `#1f7a4d` |
| `--fl-chip-radius` | `999px` |
| `--fl-chip-remove-bg` | `rgb(255 252 247 / 0.8)` |
| `--fl-palette-bg` | `#e6e0d4` |
| `--fl-palette-fg` | `#3f3a34` |
| `--fl-menu-bg` | `#fffcf7` |
| `--fl-menu-fg` | `#1c1915` |
| `--fl-menu-border` | `#e3dcd0` |
| `--fl-menu-active` | `#e5f3eb` |

The stylesheet is injected once, as `#fieldline-styles`. Classes you can target: `.fl-editor`, `.fl-chip-view`, `.fl-chip-label`, `.fl-chip-remove`, `.fl-menu`, `.fl-menu-item`, `.fl-menu-empty`, `.fl-ghost`. A pressed chip receives `is-origin`. An armed ghost receives `is-armed`. An empty editor receives `is-empty` and shows `data-placeholder`.

`prefers-reduced-motion: reduce` drops transitions on the chip, the ghost, and menu rows. The editor does not animate the text.

## Render hooks

| Option | Arguments | Returns |
| --- | --- | --- |
| `renderChip` | `{ spec, requestRemove }` | The inner view of `field-chip`. |
| `renderMenuItem` | `{ spec, query, active }` | One menu row. Set `data-chip-id`. |
| `renderMenuEmpty` | `query` | The empty menu. |
| `renderGhost` | `IChipSpec` | The node that follows the pointer. |
| `serializeChip` | `IChipSegment` | The token string for that chip. |

`createDefaultChipView`, `createDefaultMenuItem`, `createDefaultMenuEmpty`, and `createDefaultGhost` are the functions the field uses when a hook is omitted. `defineChipRenderer` and `defineMenuItemRenderer` return the function unchanged.

`fieldlineClass` joins class tokens and drops empty ones.

`writeChipDataset(element, spec, instanceId)` writes `data-chip-id`, `data-chip-label`, `data-removable`, `data-draggable`, `data-instance-id`, and `data-chip-data`.

## Tokens

The default token is <code v-pre>{{id}}</code>. `parseTemplate(template, chips)` splits on that pattern. An id missing from the catalog stays as text, braces included.

Pass `serializeChip` when the token should be something else. Parsing then prefers the longest chip token at each index, so a token that contains another as a prefix still wins.

```ts
const serializeChip = (chip) => `@${chip.id}`

mountFieldline(host, {
  chips,
  serializeChip,
  template: 'Hi @user',
})
```

`segmentsToTemplate` and `segmentsToText` are on `fieldline` and `fieldline/utilities` if you format a snapshot yourself.

The form value uses `serializeChip`. A custom token is what a submit will send.

## Paste

Paste is plain text. HTML on the clipboard is ignored, so a copy from another page cannot bring its styles in.

When `pasteTokens` is true (the default) and the text contains a token, or you set `serializeChip`, the field parses tokens with the catalog. Other pastes insert one text run. In `input` mode, newlines in the paste become spaces.

`fieldline-paste` fires with `{ text }` before the insert.

## Placeholder, mode, trigger

```ts
field.command('setPlaceholder', 'Write, or type @')
field.command('setMode', 'input')
field.command('setTrigger', '#')
```

The same three exist as attributes: `placeholder`, `mode`, `trigger`. `trigger=""` turns off the typed menu. `openMenu` still works.

Composition events (IME) close the menu and ignore input until `compositionend`, so a partial composition is not treated as a query.

[Forms](/guide/forms) covers submit. [Frameworks](/frameworks/) covers the bindings.
