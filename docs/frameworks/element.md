# Custom element

Importing `tagging-input` defines three elements:

| Element | Role |
| --- | --- |
| `tagging-input` | The input or textarea. |
| `tagging-chip` | One chip, in the draft or in a palette (`source`). |
| `tagging-menu` | The suggestion list. The field creates and positions its own. |

```html
<tagging-input
  id="draft"
  name="draft"
  mode="textarea"
  trigger="@"
  placeholder="Write, or type @"
></tagging-input>
```

```ts
import 'tagging-input'

const field = document.querySelector('#draft')
if (!(field instanceof HTMLElement) || !('command' in field)) {
  throw new Error('tagging-input is not defined')
}

field.chips = [
  { id: 'user', label: 'User' },
  { id: 'date', label: 'Date' },
]
field.command('loadTemplate', 'Hello {{user}}')
```

Attributes:

| Attribute | Values |
| --- | --- |
| `mode` | `textarea` (default) or `input` |
| `trigger` | Any string. Default `@` when the attribute is omitted. |
| `placeholder` | Shown when the draft is empty. |
| `disabled`, `readonly` | Block edits. |
| `name` | Form field name. |
| `value` | A template, applied when the field is not focused. |
| `chips` | A JSON array of specs. |

Properties `chips`, `mode`, `trigger`, and `placeholder` mirror the attributes, except `chips`, which is the live array and is not written back to the attribute.

`configure(options)` sets several of these at once, including render hooks, `maxChips`, `allowDuplicates`, `pasteTokens`, and an initial `value` or `template`.

The menu element is not something you place by hand unless you are replacing rows inside the one the field owns. Style it with the [variables](/guide/customize). Drive it with [commands](/guide/commands).

`tagging-chip` attributes for a palette item: `source`, `chip-id`, `label`. Optional `removable` and `draggable`. See [drag and drop](/guide/drag).
