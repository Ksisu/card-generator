import { describe, expect, it } from 'vitest'
import { exampleTemplate } from './example'
import { commit, COALESCE_MS, createHistory, MAX_HISTORY, redo, redoContext, undo, undoContext, type Doc } from './history'

const base: Doc = { template: exampleTemplate('en'), rows: [], copies: 1, printEmptyRows: false }
const withCopies = (d: Doc, copies: number): Doc => ({ ...d, copies })
const ctx = { step: 0, selectedId: null }

describe('history', () => {
  it('adds an entry per commit and ignores an unchanged document', () => {
    let h = createHistory(base)
    h = commit(h, h.present, { ctx, now: 0 })
    expect(h.past).toHaveLength(0)
    h = commit(h, withCopies(h.present, 2), { ctx, now: 0 })
    h = commit(h, withCopies(h.present, 3), { ctx, now: 10 })
    expect(h.past.map((c) => c.doc.copies)).toEqual([1, 2])
    expect(h.present.copies).toBe(3)
  })

  it('merges changes with the same key close together, but not after a pause', () => {
    let h = createHistory(base)
    h = commit(h, withCopies(h.present, 2), { ctx, now: 0, key: 'copies' })
    h = commit(h, withCopies(h.present, 3), { ctx, now: 500, key: 'copies' })
    h = commit(h, withCopies(h.present, 4), { ctx, now: 1000, key: 'copies' })
    expect(h.past.map((c) => c.doc.copies)).toEqual([1])
    h = commit(h, withCopies(h.present, 5), { ctx, now: 1000 + COALESCE_MS + 1, key: 'copies' })
    expect(h.past.map((c) => c.doc.copies)).toEqual([1, 4])
    h = commit(h, withCopies(h.present, 6), { ctx, now: 1000 + COALESCE_MS + 2, key: 'other' })
    expect(h.past).toHaveLength(3)
  })

  it('merges a sticky gesture however long it takes', () => {
    let h = createHistory(base)
    h = commit(h, withCopies(h.present, 2), { ctx, now: 0, key: 'drag:1', sticky: true })
    h = commit(h, withCopies(h.present, 3), { ctx, now: 60_000, key: 'drag:1', sticky: true })
    expect(h.past).toHaveLength(1)
    h = commit(h, withCopies(h.present, 4), { ctx, now: 60_001, key: 'drag:2', sticky: true })
    expect(h.past).toHaveLength(2)
  })

  it('undoes and redoes, reporting where each change was made', () => {
    let h = createHistory(base)
    h = commit(h, withCopies(h.present, 2), { ctx: { step: 1, selectedId: null }, now: 0 })
    h = commit(h, withCopies(h.present, 3), { ctx: { step: 2, selectedId: 'logo' }, now: 10 })
    expect(undoContext(h)).toEqual({ step: 2, selectedId: 'logo' })
    h = undo(h)
    expect(h.present.copies).toBe(2)
    expect(undoContext(h)).toEqual({ step: 1, selectedId: null })
    expect(redoContext(h)).toEqual({ step: 2, selectedId: 'logo' })
    h = undo(h)
    expect(h.present).toBe(base)
    h = redo(h)
    h = redo(h)
    expect(h.present.copies).toBe(3)
    expect(h.future).toHaveLength(0)
  })

  it('starts a new step after an undo even with the same key', () => {
    let h = createHistory(base)
    h = commit(h, withCopies(h.present, 2), { ctx, now: 0, key: 'copies' })
    h = undo(h)
    h = commit(h, withCopies(h.present, 5), { ctx, now: 1, key: 'copies' })
    expect(h.future).toHaveLength(0)
    expect(h.past.map((c) => c.doc.copies)).toEqual([1])
  })

  it('clears redo when a new change is made', () => {
    let h = createHistory(base)
    h = commit(h, withCopies(h.present, 2), { ctx, now: 0 })
    h = undo(h)
    h = commit(h, withCopies(h.present, 7), { ctx, now: 1 })
    expect(h.future).toHaveLength(0)
    expect(redo(h)).toBe(h)
  })

  it('keeps at most MAX_HISTORY steps and does nothing on empty stacks', () => {
    let h = createHistory(base)
    expect(undo(h)).toBe(h)
    expect(redo(h)).toBe(h)
    for (let i = 1; i <= MAX_HISTORY + 20; i++) h = commit(h, withCopies(h.present, i + 1), { ctx, now: i })
    expect(h.past).toHaveLength(MAX_HISTORY)
    expect(h.past[0].doc.copies).toBe(21)
  })
})
