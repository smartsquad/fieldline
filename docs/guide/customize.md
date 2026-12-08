# Customize

The default chip, menu, and ghost are replaceable. CSS variables restyle them when the default view is enough.

## Variables

Set them on `tagging-input`. Palette chips read the palette pair. Placed chips read the chip pair.

| Variable | Default |
| --- | --- |
| `--tagging-field-bg` | `#fffcf7` |
| `--tagging-field-fg` | `#1c1915` |
| `--tagging-field-border` | `#e3dcd0` |
| `--tagging-field-radius` | `12px` |
| `--tagging-min-height` | `2.75rem` |
| `--tagging-caret` | `#1f7a4d` |
| `--tagging-focus` | `rgb(31 122 77 / 0.18)` |
| `--tagging-placeholder` | `#6d655c` |
| `--tagging-chip-bg` | `#e5f3eb` |
| `--tagging-chip-fg` | `#1f7a4d` |
| `--tagging-chip-border` | `#1f7a4d` |
| `--tagging-chip-radius` | `999px` |
| `--tagging-chip-remove-bg` | `rgb(255 252 247 / 0.8)` |
| `--tagging-palette-bg` | `#e6e0d4` |
| `--tagging-palette-fg` | `#3f3a34` |
| `--tagging-menu-bg` | `#fffcf7` |
| `--tagging-menu-fg` | `#1c1915` |
| `--tagging-menu-border` | `#e3dcd0` |
| `--tagging-menu-active` | `#e5f3eb` |

The stylesheet is injected once, as `#tagging-input-styles`. Classes you can target: `.tagging-editor`, `.tagging-chip-view`, `.tagging-chip-label`, `.tagging-chip-remove`, `.tagging-menu`, `.tagging-menu-item`, `.tagging-menu-empty`, `.tagging-ghost`. A pressed chip receives `is-origin`. An armed ghost receives `is-armed`. An empty editor receives `is-empty` and shows `data-placeholder`.

`prefers-reduced-motion: reduce` drops transitions on the chip, the ghost, and menu rows. The editor does not animate the text.

## Render hooks

| Option | Arguments | Returns |
| --- | --- | --- |
| `renderChip` | `{ spec, requestRemove }` | The inner view of `tagging-chip`. |
| `renderMenuItem` | `{ spec, query, active }` | One menu row. Set `data-chip-id`. |
| `renderMenuEmpty` | `query` | The empty menu. |
| `renderGhost` | `IChipSpec` | The node that follows the pointer. |
| `serializeChip` | `IChipSegment` | The token string for that chip. |

`createDefaultChipView`, `createDefaultMenuItem`, `createDefaultMenuEmpty`, and `createDefaultGhost` are the functions the field uses when a hook is omitted. `defineChipRenderer` and `defineMenuItemRenderer` return the function unchanged.

`taggingInputClass` joins class tokens and drops empty ones.

`writeChipDataset(element, spec, instanceId)` writes `data-chip-id`, `data-chip-label`, `data-removable`, `data-draggable`, `data-instance-id`, and `data-chip-data`.

## Tokens

The default token is <code v-pre>{{id}}</code>. `parseTemplate(template, chips)` splits on that pattern. An id missing from the catalog stays as text, braces included.

Pass `serializeChip` when the token should be something else. Parsing then prefers the longest chip token at each index, so a token that contains another as a prefix still wins.

```ts
const serializeChip = (chip) => `@${chip.id}`

mountTaggingInput(host, {
  chips,
  serializeChip,
  template: 'Hi @user',
})
```

`segmentsToTemplate` and `segmentsToText` are on `tagging-input` and `tagging-input/utilities` if you format a snapshot yourself.

The form value uses `serializeChip`. A custom token is what a submit will send.

## Paste

Paste is plain text. HTML on the clipboard is ignored, so a copy from another page cannot bring its styles in.

When `pasteTokens` is true (the default) and the text contains a token, or you set `serializeChip`, the field parses tokens with the catalog. Other pastes insert one text run. In `input` mode, newlines in the paste become spaces.

`tagging-input-paste` fires with `{ text }` before the insert.

## Placeholder, mode, trigger

```ts
field.command('setPlaceholder', 'Write, or type @')
field.command('setMode', 'input')
field.command('setTrigger', '#')
```

The same three exist as attributes: `placeholder`, `mode`, `trigger`. `trigger=""` turns off the typed menu. `openMenu` still works.

Composition events (IME) close the menu and ignore input until `compositionend`, so a partial composition is not treated as a query.

[Forms](/guide/forms) covers submit. [Frameworks](/frameworks/) covers the bindings.
