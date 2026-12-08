---
layout: home

hero:
  name: Tagging Input
  text: Chips in the sentence.
  tagline: Drag one in, or type @ and pick.
  actions:
    - theme: brand
      text: Guide
      link: /guide/
    - theme: alt
      text: Frameworks
      link: /frameworks/
    - theme: alt
      text: API
      link: /api

features:
  - title: Drag a chip into the line
    details: A palette chip, or one already in the draft, drops at the caret. The chip stays one token.
    link: /guide/drag
  - title: Type @ to open the menu
    details: The trigger is @ unless you set another one. Arrow keys move, Enter inserts, Escape closes.
    link: /guide/menu
  - title: One editor, four hosts
    details: "tagging-input, tagging-chip, and tagging-menu are custom elements. React, Vue, and Svelte only mount them."
    link: /frameworks/
---

## Live

The Vue page mounts the same editor the package ships. Drag a chip from the row, or type `@`.

<ClientOnly>
  <HomeLive />
</ClientOnly>

## Install

::: code-group

```bash [npm]
npm i tagging-input
```

```bash [yarn]
yarn add tagging-input
```

```bash [pnpm]
pnpm add tagging-input
```

```bash [bun]
bun add tagging-input
```

:::

`react`, `vue`, and `svelte` are optional peers. The custom elements have none.

```js
import { mountTaggingInput } from 'tagging-input'

const handle = mountTaggingInput(document.querySelector('#draft'), {
  mode: 'textarea',
  trigger: '@',
  chips: [
    { id: 'user', label: 'User' },
    { id: 'date', label: 'Date' },
  ],
  template: 'Send this to {{user}} on {{date}}.',
})

handle.element.addEventListener('tagging-input-input', (event) => {
  console.log(event.detail.value.template)
})
```

[Install](/guide/) · [Chips](/guide/chips) · [Drag and drop](/guide/drag) · [Menu](/guide/menu) · [Commands](/guide/commands) · [Events](/guide/events) · [Frameworks](/frameworks/)

## Add it with a coding agent

The prompt asks for the host and the chip list, then wires one field. The full contract is the [agent guide](/agents) and [llms-full.txt](/llms-full.txt).

<ClientOnly>
  <CopyPrompt />
</ClientOnly>

## How it is built

The contenteditable tree is the source of truth while someone is typing. React state is a snapshot of that tree, read back after each edit, so a render cannot put the caret back or duplicate a chip.

Parsing, filtering, and history live in `src/core`. The DOM, the three elements, and `mountTaggingInput` live in `src/js`. React, Vue, and Svelte call that mount. They do not reimplement the draft.

A chip serializes as <code v-pre>{{id}}</code>. Text stays text. Backspace beside a chip removes the chip, not a character of its label.
