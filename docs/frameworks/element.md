# Custom element

Importing `fieldline` defines three elements:

| Element | Role |
| --- | --- |
| `field-line` | The input or textarea. |
| `field-chip` | One chip, in the draft or in a palette (`source`). |
| `field-menu` | The suggestion list. The field creates and positions its own. |

```html
<field-line
  id="draft"
  name="draft"
  mode="textarea"
  trigger="@"
  placeholder="Write, or type @"
></field-line>
```

```ts
import 'fieldline'

const field = document.querySelector('#draft')
if (!(field instanceof HTMLElement) || !('command' in field)) {
  throw new Error('field-line is not defined')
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

`field-chip` attributes for a palette item: `source`, `chip-id`, `label`. Optional `removable` and `draggable`. See [drag and drop](/guide/drag).
