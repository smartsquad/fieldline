import type { IChipSpec, IFieldlineHandle, IFieldlineOptions, TFieldMode, TSegment } from '../js/index.js'

export interface IFieldlineSvelteProps {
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
  renderChip?: IFieldlineOptions['renderChip']
  renderMenuItem?: IFieldlineOptions['renderMenuItem']
  renderMenuEmpty?: IFieldlineOptions['renderMenuEmpty']
  renderGhost?: IFieldlineOptions['renderGhost']
  serializeChip?: IFieldlineOptions['serializeChip']
  onReady?: (handle: IFieldlineHandle) => void
}

declare const Fieldline: (props: IFieldlineSvelteProps) => unknown

export default Fieldline
