# Frameworks

The custom elements are the editor. React, Vue, and Svelte mount `tagging-input` and forward props. They do not keep a second copy of the draft.

| Host | Import |
| --- | --- |
| JavaScript | `tagging-input` |
| Custom element | `tagging-input`, then `<tagging-input>` |
| React | `tagging-input/react` |
| Vue | `tagging-input/vue` |
| Svelte | `tagging-input/svelte` |

`tagging-input/core` is the parser, the filter, and the history, with no DOM. `tagging-input/utilities` adds the default views.

Pick a page:

- [React](/frameworks/react)
- [Vue](/frameworks/vue)
- [Svelte](/frameworks/svelte)
- [JavaScript](/frameworks/javascript)
- [Custom element](/frameworks/element)

A no-build page can load the IIFE from unpkg. That file defines the three elements and the `TaggingInput` global:

```html
<script src="https://unpkg.com/tagging-input"></script>
<tagging-input id="draft" mode="textarea"></tagging-input>
<script>
  const field = document.querySelector('#draft')
  field.chips = [{ id: 'user', label: 'User' }]
  field.command('loadTemplate', 'Hello {{user}}')
</script>
```

jsDelivr serves the same file at `https://cdn.jsdelivr.net/npm/tagging-input`.

Events you do not see as a prop are on the element. [Events](/guide/events) lists them. `onReady` in React and Svelte, and the `ready` emit in Vue, hands you the handle.
