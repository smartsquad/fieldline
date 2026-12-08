# API

Package entries:

| Entry | Exports |
| --- | --- |
| `tagging-input` | `mountTaggingInput`, `defineTaggingInputElements`, the three element classes, constants, core helpers, default views |
| `tagging-input/core` | Types, `parseTemplate`, `filterChips`, `matchTrigger`, history, segment edits. No DOM. |
| `tagging-input/utilities` | Filter, template helpers, `createDefaultChipView`, `defineChipRenderer`, `writeChipDataset` |
| `tagging-input/react` | `TaggingInput` |
| `tagging-input/vue` | `TaggingInput` |
| `tagging-input/svelte` | The Svelte component, plus `mountTaggingInput` from the JS condition |

## mountTaggingInput(target, options)

Returns `{ element, destroy, getValue, setValue, update, command }`.

`ITaggingInputOptions`:

| Option | Default |
| --- | --- |
| `chips` | `[]` |
| `value` | unset |
| `template` | unset |
| `mode` | `textarea` |
| `trigger` | `@` |
| `placeholder` | `''` |
| `disabled` | false |
| `readonly` | false |
| `maxChips` | no limit |
| `allowDuplicates` | true |
| `pasteTokens` | true |
| `serializeChip` | Returns the token for one chip. Default is <code v-pre>{{id}}</code>. |
| `renderChip` | `createDefaultChipView` |
| `renderMenuItem` | `createDefaultMenuItem` |
| `renderMenuEmpty` | `createDefaultMenuEmpty` |
| `renderGhost` | `createDefaultGhost` |

## Types

```ts
interface IChipSpec {
  id: string
  label: string
  group?: string
  keywords?: readonly string[]
  description?: string
  data?: Readonly<Record<string, string>>
  removable?: boolean
  draggable?: boolean
  disabled?: boolean
}

interface IChipSegment {
  type: 'chip'
  instanceId: string
  id: string
  label: string
  data?: Readonly<Record<string, string>>
  removable: boolean
  draggable: boolean
}

type TSegment = { type: 'text'; value: string } | IChipSegment

interface ICaret {
  segment: number
  offset: number
}

interface IFieldValue {
  segments: readonly TSegment[]
  template: string
  text: string
}
```

## Constants

| Export | Value |
| --- | --- |
| `EDefaultTrigger` | `@` |
| `EDragThresholdPx` | `6` |
| `EDragMime` | `application/x-tagging-input+json` |
| `EFieldElementName` | `tagging-input` |
| `EChipElementName` | `tagging-chip` |
| `EMenuElementName` | `tagging-menu` |
| `EHistoryLimit` | `100` |
| `ETaggingInputEvent` | event name map |
| `ETaggingInputCommand` | command name map |
| `ERejectReason` | reject reason map |

## Core functions

| Function | Role |
| --- | --- |
| `parseTemplate(template, chips, serializeChip?)` | Template to segments. |
| `segmentsToTemplate(segments, serializeChip?)` | Segments to a template. |
| `segmentsToText(segments)` | Segments to labels. |
| `filterChips(chips, query)` | Enabled chips whose label, id, group, description, or keywords contain the query. |
| `chipMatches(spec, query)` | One chip against a query. |
| `groupChips(chips)` | Menu groups. Empty group first. |
| `matchTrigger(beforeCaret, trigger)` | The active trigger, or `null`. |
| `createInstanceId()` | `crypto.randomUUID`, or a counter when that is missing. |
| `chipSegment(spec, instanceId?)` | A placed chip. |

Segment edits `insertSegment`, `insertText`, `removeChip`, and `moveChip` are exported for tests and for hosts that keep a snapshot outside the DOM. The element is the editor people use.

Pages for behavior: [commands](/guide/commands), [events](/guide/events), [customize](/guide/customize), [forms](/guide/forms).
