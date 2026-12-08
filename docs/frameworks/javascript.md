# JavaScript

```ts
import { mountTaggingInput } from 'tagging-input'

const host = document.querySelector('#draft')
if (!(host instanceof HTMLElement)) {
  throw new Error('missing #draft')
}

const handle = mountTaggingInput(host, {
  mode: 'textarea',
  trigger: '@',
  placeholder: 'Write, or type @',
  chips: [
    { id: 'user', label: 'User', group: 'People' },
    { id: 'date', label: 'Date', group: 'Time' },
  ],
  template: 'Send this to {{user}} on {{date}}.',
})

handle.element.addEventListener('tagging-input-input', (event) => {
  event.detail.value.template
})

handle.command('insertChip', { id: 'user', label: 'User' })
handle.destroy()
```

`destroy()` removes the `tagging-input` the helper appended. If you passed an existing `tagging-input` as the target, `destroy()` clears it and leaves the element.

`update(options)` calls `configure`. A `value` or `template` that matches the draft is left alone.

`getValue`, `setValue`, and `command` are the same functions as on the element.

Import `tagging-input/core` when you only need `parseTemplate`, `filterChips`, or `matchTrigger` and you are not in a browser.

The [custom element](/frameworks/element) page is the same editor without the helper.
