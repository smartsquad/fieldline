# React

```tsx
import { useState } from 'react'
import { TaggingInput } from 'tagging-input/react'
import type { IFieldValue, TSegment } from 'tagging-input'

const chips = [
  { id: 'user', label: 'User' },
  { id: 'date', label: 'Date' },
]

export function Draft() {
  const [segments, setSegments] = useState<readonly TSegment[]>([])

  return (
    <TaggingInput
      mode="textarea"
      trigger="@"
      chips={chips}
      placeholder="Write, or type @"
      value={segments}
      onInput={(value: IFieldValue) => setSegments(value.segments)}
      onReady={(handle) => {
        handle.command('loadTemplate', 'Send this to {{user}}.')
      }}
    />
  )
}
```

`value` is the segment list. When it differs from the draft, the field writes it. Echo `onInput` back into state and the caret stays: the keys match, so the field does not render again.

Leave `value` unset for an uncontrolled field. Use `template` for the first paint in that case.

| Prop | Role |
| --- | --- |
| `chips`, `mode`, `trigger`, `placeholder` | Passed through to the element. |
| `disabled`, `readonly`, `maxChips`, `allowDuplicates`, `pasteTokens` | Same names as `mountTaggingInput`. |
| `renderChip`, `renderMenuItem`, `renderMenuEmpty`, `renderGhost`, `serializeChip` | The [customize](/guide/customize) hooks. |
| `onInput` | `tagging-input-input`. |
| `onChange` | `tagging-input-change`. |
| `onReject` | `tagging-input-reject`, with the reason string. |
| `onReady` | The handle, after mount. |
| `fieldRef` | Same handle, as a ref object or a callback. |
| `className` | On the host div. |

Other events: `handle.element.addEventListener` inside `onReady`. The element is the `tagging-input` from [commands](/guide/commands) and [events](/guide/events).

React 18 and 19 both work. The binding does not pass chip objects through DOM attributes, so a re-render cannot reset the caret by reconciling the contenteditable tree.
