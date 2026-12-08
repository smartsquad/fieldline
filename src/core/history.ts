import { EHistoryLimit } from './constants'
import { cloneSegments, valueKey } from './segments'
import type { TSegment } from './types'

export class TaggingInputHistory {
  private undoStack: TSegment[][] = []

  private redoStack: TSegment[][] = []

  reset(): void {
    this.undoStack = []
    this.redoStack = []
  }

  push(previous: readonly TSegment[]): void {
    const snapshot = cloneSegments(previous)
    const top = this.undoStack[this.undoStack.length - 1]
    if (top && valueKey(top) === valueKey(snapshot)) {
      return
    }
    this.undoStack.push(snapshot)
    if (this.undoStack.length > EHistoryLimit) {
      this.undoStack.shift()
    }
    this.redoStack = []
  }

  undo(current: readonly TSegment[]): TSegment[] | null {
    const previous = this.undoStack.pop()
    if (!previous) {
      return null
    }
    this.redoStack.push(cloneSegments(current))
    return cloneSegments(previous)
  }

  redo(current: readonly TSegment[]): TSegment[] | null {
    const next = this.redoStack.pop()
    if (!next) {
      return null
    }
    this.undoStack.push(cloneSegments(current))
    return cloneSegments(next)
  }

  canUndo(): boolean {
    return this.undoStack.length > 0
  }

  canRedo(): boolean {
    return this.redoStack.length > 0
  }
}
