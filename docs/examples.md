# Examples

The [home page](/) is the running example: a textarea, a single-line input, and a row of palette chips. The template under the fields is `getValue().template`. The line under that is the last event name.

## Seed

```ts
const chips = [
  { id: 'user', label: 'User', group: 'People' },
  { id: 'date', label: 'Date', group: 'Time' },
  { id: 'amount', label: 'Amount', group: 'Money' },
  { id: 'status', label: 'Status', group: 'Work' },
  { id: 'project', label: 'Project', group: 'Work' },
  { id: 'owner', label: 'Owner', group: 'People' },
]

const template = 'Send the invoice to {{user}} before {{date}}.\nMark {{amount}} as {{status}} once it clears.'
```

That string is what `loadTemplate` accepts. The home page passes it as `template` to `mountTaggingInput`.

## One field, then a command

```ts
import { mountTaggingInput } from 'tagging-input'

const handle = mountTaggingInput(host, { chips, mode: 'textarea', template })
handle.command('insertText', ' Thanks.')
```

## Block one chip

```ts
handle.element.addEventListener('tagging-input-before-chip-remove', (event) => {
  if (event.detail.chip.id === 'owner') {
    event.preventDefault()
  }
})
```

## Framework snippets

Each framework page is a complete component, not a fragment:

- [React](/frameworks/react)
- [Vue](/frameworks/vue)
- [Svelte](/frameworks/svelte)
- [JavaScript](/frameworks/javascript)
- [Custom element](/frameworks/element)

The [agent guide](/agents) is the same contract, written as instructions.
