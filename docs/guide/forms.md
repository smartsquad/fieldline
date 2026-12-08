# Forms

`field-line` is a form-associated custom element. Give it a `name`. On each edit it sets the form value to the current template, <code v-pre>{{id}}</code> tokens or your `serializeChip` output.

```html
<form>
  <field-line name="draft" mode="textarea" placeholder="Write, or type @"></field-line>
  <button type="submit">Save</button>
</form>
```

```ts
form.addEventListener('submit', (event) => {
  event.preventDefault()
  const data = new FormData(form)
  data.get('draft')
})
```

## Disabled and readonly

`disabled` blocks edits and removes the field from the tab order of the editable surface (`contenteditable` becomes `false`). `readonly` does the same for typing, drag, and the menu, and sets `aria-readonly`.

Both still accept `setValue` and `loadTemplate`, so you can render a draft the person is not allowed to change.

A surrounding `<fieldset disabled>` calls `formDisabledCallback` in supporting browsers. The attribute path above is the one the element implements itself: set `disabled` or `readonly` on `field-line`.

## Enter

In `textarea` mode, Enter inserts a newline. In `input` mode, Enter does not insert a newline and the field emits `fieldline-change`.

Blur also emits `fieldline-change`. Use that when the template should be stored as the person leaves the field, and `fieldline-input` when it should follow every key.

## What is not in the value

Labels are not the form value. `text` on `getValue()` is the label view, for a preview. Submit `template` if you need to parse the chips again. `parseTemplate` from `fieldline/core` does that when you have the same catalog.

Instance ids are not in the template. After a round trip, new ids are minted. If you need stable instances across a save, store `segments` yourself, including `instanceId`, and pass them back to `setValue`.

See [commands](/guide/commands) for `loadTemplate` and `setValue`.
