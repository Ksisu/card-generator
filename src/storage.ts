import type { Row } from './model/rows'
import { parseTemplate, type Template } from './model/template'

const KEY = 'card-generator-state'

export interface SavedState {
  template: Template
  rows: Row[]
  copies: number
}

export function loadState(): SavedState | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const data = JSON.parse(raw)
    const rows: Row[] = Array.isArray(data.rows)
      ? data.rows
          .filter((r: unknown) => typeof r === 'object' && r !== null)
          .map((r: Record<string, unknown>) =>
            Object.fromEntries(Object.entries(r).filter(([, v]) => typeof v === 'string')),
          )
      : []
    const copies = typeof data.copies === 'number' && data.copies > 0 ? Math.floor(data.copies) : 1
    return { template: parseTemplate(data.template), rows, copies }
  } catch {
    return null
  }
}

/** Returns false when the browser refused to store the state (usually the size quota). */
export function saveState(state: SavedState): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}
