# Tagging Input

Chips in the sentence. Drag one in, or type `@` and pick.

Open-source editor for inputs and textareas that hold chips: drag one in, or type @ and pick from the menu.

## What it does

`field-line` is a contenteditable input or textarea. A chip is one token: the caret does not enter it, Backspace beside it removes the whole chip, and a drag moves it. Typing the trigger, `@` unless you change it, opens `field-menu` on the catalog.

The DOM editor is the component. React, Vue, and Svelte call `mountFieldline`. They do not render the draft themselves.

The [home page](https://smartsquad.github.io/fieldline/) runs that editor: a textarea, a one-line input, and a row of chips you can drag.

## Install

```bash
bun add fieldline
# or
npm i fieldline
```

`react`, `vue`, and `svelte` are optional peers. The JavaScript entry and the custom elements have none.

## Usage

```ts
import { mountFieldline } from 'fieldline'

const handle = mountFieldline(document.querySelector('#draft'), {
  mode: 'textarea',
  trigger: '@',
  chips: [
    { id: 'user', label: 'User' },
    { id: 'date', label: 'Date' },
  ],
  template: 'Send this to {{user}} on {{date}}.',
})

handle.element.addEventListener('fieldline-input', (event) => {
  console.log(event.detail.value.template)
})
```

Custom element:

```html
<script type="module" src="https://unpkg.com/fieldline"></script>
<field-line id="draft" mode="textarea" trigger="@"></field-line>
<script>
  const field = document.querySelector('#draft')
  field.chips = [{ id: 'user', label: 'User' }]
  field.command('loadTemplate', 'Hello {{user}}')
</script>
```

### React

```tsx
import { Fieldline } from 'fieldline/react'

<Fieldline mode="textarea" chips={chips} onInput={(value) => console.log(value.template)} />
```

### Vue

```vue
<script setup lang="ts">
import { Fieldline } from 'fieldline/vue'
</script>

<template>
  <Fieldline v-model="segments" mode="textarea" :chips="chips" />
</template>
```

### Svelte

```svelte
<script lang="ts">
  import Fieldline from 'fieldline/svelte'
</script>

<Fieldline bind:value={segments} {chips} mode="textarea" />
```

Guides: [React](https://smartsquad.github.io/fieldline/frameworks/react.html), [Vue](https://smartsquad.github.io/fieldline/frameworks/vue.html), [Svelte](https://smartsquad.github.io/fieldline/frameworks/svelte.html), [JavaScript](https://smartsquad.github.io/fieldline/frameworks/javascript.html), [custom element](https://smartsquad.github.io/fieldline/frameworks/element.html).

## How it works

- The contenteditable tree is the source of truth while someone is typing. `getValue()` is a snapshot: `segments`, a `{{id}}` template, and a label string.
- `src/core` parses, filters, and stores undo. `src/js` owns the DOM, the drag, and the menu.
- Commands (`insertChip`, `openMenu`, `setMenuItems`, …) and cancelable `fieldline-before-*` events are the control surface. The list is the [command guide](https://smartsquad.github.io/fieldline/guide/commands.html) and the [event guide](https://smartsquad.github.io/fieldline/guide/events.html).
- A chip view, a menu row, the empty menu, the drag ghost, and the token format are replaceable. CSS variables restyle the defaults.

## Docs

Site: [smartsquad.github.io/fieldline](https://smartsquad.github.io/fieldline/). Local site:

```bash
bun install
bun dev
```

`http://127.0.0.1:5173/fieldline/` is VitePress. `bun run docs:dev` is the same command.

Agent instructions: [agents](https://smartsquad.github.io/fieldline/agents.html), [llms.txt](https://smartsquad.github.io/fieldline/llms.txt), [llms-full.txt](https://smartsquad.github.io/fieldline/llms-full.txt), and `skills/fieldline/SKILL.md`.

## Repository structure

```text
fieldline/
├── src/core/            parse, filter, history, segment edits
├── src/js/              mount(), field-line, field-chip, field-menu
├── src/react/           Fieldline
├── src/vue/             Fieldline
├── src/svelte/          Fieldline.svelte
├── src/utilities/       views and template helpers
├── docs/                VitePress site (GitHub Pages)
├── skills/fieldline/    agent skill
├── tests/
├── AGENTS.md · CONVENTIONS.md · CONTRIBUTING.md · CHANGELOG.md
└── LICENSE
```

## Author

Implemented by [Massimo De Luisa](https://deluisa.me).

Published by [Smart Squad Srl](https://smartsquad.io).

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT, copyright Smart Squad Srl. See [LICENSE](LICENSE).
