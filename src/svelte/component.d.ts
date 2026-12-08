import type { IChipSpec, ITaggingInputHandle, ITaggingInputOptions, TFieldMode, TSegment } from '../js/index.js'

export interface ITaggingInputSvelteProps {
  value?: readonly TSegment[]
  chips?: readonly IChipSpec[]
  mode?: TFieldMode
  trigger?: string
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  maxChips?: number | null
  allowDuplicates?: boolean
  pasteTokens?: boolean
  renderChip?: ITaggingInputOptions['renderChip']
  renderMenuItem?: ITaggingInputOptions['renderMenuItem']
  renderMenuEmpty?: ITaggingInputOptions['renderMenuEmpty']
  renderGhost?: ITaggingInputOptions['renderGhost']
  serializeChip?: ITaggingInputOptions['serializeChip']
  onReady?: (handle: ITaggingInputHandle) => void
}

declare const TaggingInput: (props: ITaggingInputSvelteProps) => unknown

export default TaggingInput
