import { useCallback, useReducer } from 'react'
import type { Row } from './model/rows'
import type { Template } from './model/template'
import { commit, createHistory, redo, redoContext, undo, undoContext, type Context, type Doc, type History } from './model/history'

type Action =
  | { type: 'commit'; update: (d: Doc) => Doc; ctx: Context; now: number; key?: string; sticky?: boolean }
  | { type: 'undo' }
  | { type: 'redo' }

function reducer(h: History, action: Action): History {
  switch (action.type) {
    case 'commit':
      return commit(h, action.update(h.present), action)
    case 'undo':
      return undo(h)
    case 'redo':
      return redo(h)
  }
}

export interface Commit {
  (update: (d: Doc) => Doc, ctx: Context, key?: string, sticky?: boolean): void
}

/** The document with its undo/redo history. Time and context come in with each action. */
export function useHistory(initial: () => Doc) {
  const [history, dispatch] = useReducer(reducer, undefined, () => createHistory(initial()))
  const commitDoc = useCallback<Commit>(
    (update, ctx, key, sticky) => dispatch({ type: 'commit', update, ctx, now: Date.now(), key, sticky }),
    [],
  )
  const undoDoc = useCallback(() => dispatch({ type: 'undo' }), [])
  const redoDoc = useCallback(() => dispatch({ type: 'redo' }), [])
  return {
    doc: history.present,
    commit: commitDoc,
    undo: undoDoc,
    redo: redoDoc,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    undoContext: undoContext(history),
    redoContext: redoContext(history),
  }
}

export interface EditOptions {
  /** Changes with the same key close together form one undo step (typing in one field). */
  key?: string
  /** Merge every change of this key into one step, however long it takes (one drag). */
  sticky?: boolean
  /** The element the change is about, re-selected on undo/redo; defaults to the selection. */
  focus?: string | null
}

/**
 * Merge key for a property change: typing, sliders and pickers on the same properties merge
 * into one step, but toggles (booleans) stay separate so two quick clicks are two steps.
 */
export function mergeKey(prefix: string, patch: object): string | undefined {
  if (Object.values(patch).some((v) => typeof v === 'boolean')) return undefined
  return `${prefix}:${Object.keys(patch).sort().join(',')}`
}

export type SetTemplate = (update: (t: Template) => Template, options?: EditOptions) => void
export type SetRows = (rows: Row[], options?: EditOptions) => void
