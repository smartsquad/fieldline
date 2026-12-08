import type { ITriggerMatch } from './types'

/**
 * The trigger opens the menu when it sits at the start of the text before the caret,
 * or after a character that is not a letter, number, underscore, or hyphen.
 * `email@host` does not open the menu. `(@owner` does.
 * The query is the run of non-whitespace after the trigger. A space ends it.
 */
export function matchTrigger(beforeCaret: string, trigger: string): ITriggerMatch | null {
  if (!trigger || !beforeCaret.includes(trigger)) {
    return null
  }
  let index = beforeCaret.lastIndexOf(trigger)
  while (index >= 0) {
    const previous = index === 0 ? undefined : beforeCaret[index - 1]
    const query = beforeCaret.slice(index + trigger.length)
    if (isBoundary(previous) && !/\s/u.test(query)) {
      return {
        trigger,
        query,
        start: index,
        end: beforeCaret.length,
      }
    }
    if (index === 0) {
      break
    }
    index = beforeCaret.lastIndexOf(trigger, index - 1)
  }
  return null
}

function isBoundary(char: string | undefined): boolean {
  if (char === undefined) {
    return true
  }
  return /[^\p{L}\p{N}_-]/u.test(char)
}

/** Map an index in a zero-width-space-stripped string back to the raw string. */
export function rawIndexForStripped(raw: string, strippedIndex: number, zeroWidth: string): number {
  let stripped = 0
  for (let index = 0; index < raw.length; index += 1) {
    if (raw[index] === zeroWidth) {
      continue
    }
    if (stripped === strippedIndex) {
      return index
    }
    stripped += 1
  }
  return raw.length
}
