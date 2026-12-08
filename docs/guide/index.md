# Install

Tagging Input is an input or a textarea that holds chips. A chip is one token: the caret does not enter it, and a drag moves the whole chip.

## Install the package

::: code-group

```bash [npm]
npm i tagging-input
```

```bash [pnpm]
pnpm add tagging-input
```

```bash [yarn]
yarn add tagging-input
```

```bash [bun]
bun add tagging-input
```

:::

Install `react`, `vue`, or `svelte` only if you import that binding. The JavaScript entry and the custom elements do not need them.

## Mount one field

`mountTaggingInput` appends a `tagging-input` to the host and returns a handle.

```ts
import { mountTaggingInput } from 'tagging-input'

const draft = document.querySelector('#draft')
if (!draft) {
  throw new Error('missing #draft')
}

const handle = mountTaggingInput(draft, {
  mode: 'textarea',
  trigger: '@',
  placeholder: 'Write, or type @',
  chips: [
    { id: 'user', label: 'User' },
    { id: 'date', label: 'Date' },
  ],
  template: 'Send this to {{user}}.',
})

handle.element.addEventListener('tagging-input-input', (event) => {
  const template = event.detail.value.template
  console.log(template)
})
```

`mode: 'input'` is one line. Enter does not insert a newline. `mode: 'textarea'` keeps newlines.

`trigger` defaults to `@`. Set it to `''` when the menu should open only from `openMenu`.

## Read the value

`getValue()` returns three views of the same draft:

| Field | Contents |
| --- | --- |
| `segments` | Text runs and chips, in order, with a stable `instanceId` on each chip. |
| `template` | Chips written as <code v-pre>{{id}}</code>. This is the form value. |
| `text` | Chips written as their labels. |

```ts
handle.getValue()
// {
//   segments: [
//     { type: 'text', value: 'Send this to ' },
//     { type: 'chip', instanceId: '…', id: 'user', label: 'User', removable: true, draggable: true },
//     { type: 'text', value: '.' },
//   ],
//   template: 'Send this to {{user}}.',
//   text: 'Send this to User.',
// }
```

Two chips can share an `id`. `instanceId` tells them apart. The default template keeps only the `id`, so a round trip through `template` mints new instance ids.

## What to read next

- [Chips](/guide/chips) for the catalog and a custom chip view.
- [Drag and drop](/guide/drag) for palette chips and moves inside the draft.
- [Menu](/guide/menu) for the trigger and `setMenuItems`.
- [Commands](/guide/commands) and [events](/guide/events) for full control.
- [Frameworks](/frameworks/) when the page is React, Vue, or Svelte.

The home page runs this editor. The [API](/api) lists every option.
