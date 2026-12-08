import { describe, expect, it } from 'vitest'
import { filterChips, groupChips } from '../src/core/filter'
import { TaggingInputHistory } from '../src/core/history'
import { chipSegment, insertSegment, insertText, moveChip, removeChip } from '../src/core/segments'
import { parseTemplate, segmentsToTemplate, segmentsToText } from '../src/core/template'
import { matchTrigger, rawIndexForStripped } from '../src/core/trigger'
import type { IChipSpec, TSegment } from '../src/core/types'

const EChips: readonly IChipSpec[] = [
  { id: 'user', label: 'User', keywords: ['person'], group: 'People' },
  { id: 'date', label: 'Date', group: 'Time', description: 'A calendar day' },
  { id: 'amount', label: 'Amount' },
  { id: 'retired', label: 'Retired', disabled: true },
]

describe('template', () => {
  it('parses known tokens and leaves unknown ones as text', () => {
    const segments = parseTemplate('Send to {{user}} on {{nope}}.', EChips)
    expect(segmentsToTemplate(segments)).toBe('Send to {{user}} on {{nope}}.')
    expect(segmentsToText(segments)).toBe('Send to User on {{nope}}.')
    expect(segments.filter((segment) => segment.type === 'chip')).toHaveLength(1)
  })

  it('round-trips a custom token when it is longer than another chip token', () => {
    const serialize = (chip: { id: string }) => (chip.id === 'user' ? '@user' : `@${chip.id}`)
    const segments = parseTemplate('Hi @user and @date', EChips, serialize)
    expect(segments.map((segment) => segment.type === 'chip' ? segment.id : segment.value)).toEqual(['Hi ', 'user', ' and ', 'date'])
  })
})

describe('trigger', () => {
  it('matches a trigger at a boundary and ignores an address', () => {
    expect(matchTrigger('Hello @', '@')).toMatchObject({ query: '', start: 6 })
    expect(matchTrigger('Hello @us', '@')?.query).toBe('us')
    expect(matchTrigger('(@owner', '@')?.query).toBe('owner')
    expect(matchTrigger('email@host', '@')).toBeNull()
    expect(matchTrigger('Hello @us there', '@')).toBeNull()
    expect(matchTrigger('see [[da', '[[')?.query).toBe('da')
    expect(matchTrigger('plain', '@')).toBeNull()
    expect(matchTrigger('@user', '')).toBeNull()
  })

  it('maps a stripped index through a zero-width space', () => {
    expect(rawIndexForStripped('A\u200B@u', 1, '\u200B')).toBe(2)
  })
})

describe('filter', () => {
  it('matches label, id, and keywords, and skips disabled chips', () => {
    expect(filterChips(EChips, '').map((chip) => chip.id)).toEqual(['user', 'date', 'amount'])
    expect(filterChips(EChips, 'PER').map((chip) => chip.id)).toEqual(['user'])
    expect(filterChips(EChips, 'dat').map((chip) => chip.id)).toEqual(['date'])
    expect(filterChips(EChips, 'retired')).toEqual([])
  })

  it('puts the empty group first', () => {
    expect(groupChips(filterChips(EChips, '')).map((group) => group.group)).toEqual(['', 'People', 'Time'])
  })
})

describe('segments', () => {
  it('inserts, removes, and moves a chip without losing the destination', () => {
    const userSpec = EChips.find((chip) => chip.id === 'user')
    const dateSpec = EChips.find((chip) => chip.id === 'date')
    if (!userSpec || !dateSpec) {
      throw new Error('catalog')
    }
    const user = chipSegment(userSpec, 'u1')
    const date = chipSegment(dateSpec, 'd1')
    let segments: TSegment[] = [{ type: 'text', value: 'Hello world' }]
    segments = insertSegment(segments, user, { segment: 0, offset: 6 })
    expect(segmentsToTemplate(segments)).toBe('Hello {{user}}world')
    segments = insertText(segments, '!', { segment: segments.length, offset: 0 })
    expect(segmentsToText(segments)).toBe('Hello Userworld!')
    segments = moveChip(segments, 'u1', { segment: 0, offset: 0 })
    expect(segmentsToTemplate(segments)).toBe('{{user}}Hello world!')
    segments = insertSegment(segments, date, { segment: segments.length, offset: 0 })
    segments = removeChip(segments, 'u1')
    expect(segmentsToTemplate(segments)).toBe('Hello world!{{date}}')
  })
})

describe('history', () => {
  it('undoes and redoes', () => {
    const history = new TaggingInputHistory()
    const first: TSegment[] = [{ type: 'text', value: 'a' }]
    const second: TSegment[] = [{ type: 'text', value: 'ab' }]
    history.push(first)
    expect(history.undo(second)?.[0]).toMatchObject({ value: 'a' })
    expect(history.redo([{ type: 'text', value: 'a' }])?.[0]).toMatchObject({ value: 'ab' })
    expect(history.undo([{ type: 'text', value: 'ab' }])?.[0]).toMatchObject({ value: 'a' })
    expect(history.undo([])).toBeNull()
  })
})
