// Undo/redo history over the whole document (template, table rows, copies). Snapshots
// are the previous immutable objects, so unchanged parts (including images) are shared.
import type { Row } from './rows'
import type { Template } from './template'

export interface Doc {
  template: Template
  rows: Row[]
  copies: number
  /** Print empty table rows too, as blank cards. */
  printEmptyRows: boolean
}

/** Where a change was made, so undo/redo can show it. */
export interface Context {
  step: number
  selectedId: string | null
}

interface Change {
  doc: Doc
  ctx: Context
}

export interface History {
  past: Change[]
  present: Doc
  future: Change[]
  lastKey: string | null
  lastTime: number
}

export const MAX_HISTORY = 100
/** Changes with the same key closer together than this become one undo step. */
export const COALESCE_MS = 1500

export function createHistory(doc: Doc): History {
  return { past: [], present: doc, future: [], lastKey: null, lastTime: 0 }
}

export interface CommitOptions {
  ctx: Context
  now: number
  /** Changes sharing a key (e.g. typing in one field) are merged into one step. */
  key?: string
  /** Merge with the previous change of the same key however much time passed (one drag). */
  sticky?: boolean
}

export function commit(h: History, next: Doc, { ctx, now, key, sticky }: CommitOptions): History {
  if (next === h.present) return h
  const merge = key !== undefined && key === h.lastKey && (sticky || now - h.lastTime <= COALESCE_MS)
  return {
    past: merge ? h.past : [...h.past, { doc: h.present, ctx }].slice(-MAX_HISTORY),
    present: next,
    future: [],
    lastKey: key ?? null,
    lastTime: now,
  }
}

export function undo(h: History): History {
  const last = h.past.at(-1)
  if (!last) return h
  return {
    past: h.past.slice(0, -1),
    present: last.doc,
    future: [{ doc: h.present, ctx: last.ctx }, ...h.future],
    lastKey: null,
    lastTime: 0,
  }
}

export function redo(h: History): History {
  const next = h.future[0]
  if (!next) return h
  return {
    past: [...h.past, { doc: h.present, ctx: next.ctx }],
    present: next.doc,
    future: h.future.slice(1),
    lastKey: null,
    lastTime: 0,
  }
}

/** Context of the change that undo would revert. */
export const undoContext = (h: History): Context | null => h.past.at(-1)?.ctx ?? null
/** Context of the change that redo would re-apply. */
export const redoContext = (h: History): Context | null => h.future[0]?.ctx ?? null
