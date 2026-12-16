import { describe, expect, it } from 'vitest'
import { cellToString, isMultiCellPaste, parseClipboardTable, pasteIntoRows, printedRows, remapRows, rowsFromSheet, sheetFromRows, type Row } from './rows'

const fields = [
  { id: 'a', label: 'Full name' },
  { id: 'b', label: 'Nickname' },
  { id: 'c', label: 'Nickname only' },
]

describe('sheetFromRows', () => {
  it('writes a header and skips empty rows', () => {
    const rows: Row[] = [{ a: 'Anna Example', b: 'Anna' }, { a: ' ', b: '' }, { c: 'Steve' }]
    expect(sheetFromRows(rows, fields)).toEqual([
      ['Full name', 'Nickname', 'Nickname only'],
      ['Anna Example', 'Anna', ''],
      ['', '', 'Steve'],
    ])
  })
})

describe('printedRows', () => {
  const fields = [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }]
  const rows: Row[] = [{ a: 'Anna' }, {}, { a: ' ', b: '' }, { b: 'Joe' }]

  it('skips empty rows by default', () => {
    expect(printedRows(rows, fields, false)).toEqual([{ a: 'Anna' }, { b: 'Joe' }])
    expect(printedRows([], fields, false)).toEqual([])
  })

  it('prints every row, empty ones as blank cards, when asked', () => {
    expect(printedRows(rows, fields, true)).toHaveLength(4)
    expect(printedRows([], fields, true)).toEqual([{}])
  })
})

describe('rowsFromSheet', () => {
  it('matches columns by header, ignoring case, order and extra columns', () => {
    const sheet = [
      ['NICKNAME', 'Email', 'full name '],
      ['Anna', 'a@example.com', 'Anna Example'],
      [null, null, null],
      ['Joe', '', 'Joseph Sample'],
    ]
    const r = rowsFromSheet(sheet, fields)
    expect(r.byPosition).toBe(false)
    expect(r.rows).toEqual([
      { a: 'Anna Example', b: 'Anna', c: '' },
      { a: 'Joseph Sample', b: 'Joe', c: '' },
    ])
    expect(r.ignored).toEqual(['Email'])
    expect(r.missing).toEqual(['Nickname only'])
  })

  it('falls back to column order when no header matches', () => {
    const r = rowsFromSheet([['Anna Example', 'Anna'], ['Joseph Sample', 'Joe']], fields)
    expect(r.byPosition).toBe(true)
    expect(r.rows).toEqual([
      { a: 'Anna Example', b: 'Anna', c: '' },
      { a: 'Joseph Sample', b: 'Joe', c: '' },
    ])
  })

  it('round-trips with sheetFromRows', () => {
    const rows: Row[] = [{ a: 'Anna Example', b: 'Anna', c: '' }, { a: '', b: '', c: 'Steve' }]
    expect(rowsFromSheet(sheetFromRows(rows, fields), fields).rows).toEqual(rows)
  })
})

describe('remapRows', () => {
  const rows: Row[] = [{ a: 'Anna Example', b: 'Anna', c: '' }, { a: '', b: '', c: '' }, { a: '', b: '', c: 'Steve' }]

  it('matches fields by name', () => {
    const to = [
      { id: 'x', label: 'nickname' },
      { id: 'y', label: 'Full Name' },
    ]
    expect(remapRows(rows, fields, to)).toEqual([{ x: 'Anna', y: 'Anna Example' }])
  })

  it('falls back to position without turning names into a row', () => {
    const to = [
      { id: 'x', label: 'Teljes név' },
      { id: 'y', label: 'Becenév' },
      { id: 'z', label: 'Csak becenév' },
    ]
    expect(remapRows(rows, fields, to)).toEqual([
      { x: 'Anna Example', y: 'Anna', z: '' },
      { x: '', y: '', z: 'Steve' },
    ])
  })

  it('returns no rows for an empty table', () => {
    expect(remapRows([], fields, [{ id: 'x', label: 'Other' }])).toEqual([])
  })
})

describe('cellToString', () => {
  it('formats numbers, dates and blanks', () => {
    expect(cellToString(42)).toBe('42')
    expect(cellToString(new Date(2027, 2, 5))).toBe('2027-03-05')
    expect(cellToString(null)).toBe('')
    expect(cellToString('  x ')).toBe('x')
  })
})

describe('clipboard', () => {
  it('parses tab-separated rows with a trailing newline', () => {
    expect(parseClipboardTable('a\tb\r\nc\td\r\n')).toEqual([
      ['a', 'b'],
      ['c', 'd'],
    ])
  })

  it('parses quoted cells with newlines and quotes', () => {
    expect(parseClipboardTable('"two\nlines"\t"say ""hi"""\nx\t')).toEqual([
      ['two\nlines', 'say "hi"'],
      ['x', ''],
    ])
  })

  it('treats a single value as a normal paste', () => {
    expect(isMultiCellPaste('Anna')).toBe(false)
    expect(isMultiCellPaste('Anna\n')).toBe(false)
    expect(isMultiCellPaste('Anna\tB')).toBe(true)
    expect(isMultiCellPaste('Anna\nJoe')).toBe(true)
  })

  it('pastes a block from the focused cell, adding rows and dropping extra columns', () => {
    const rows = [{ a: 'keep', b: '', c: '' }]
    const next = pasteIntoRows(rows, fields, 0, 1, 'B1\tC1\tX\nB2\tC2')
    expect(next).toEqual([
      { a: 'keep', b: 'B1', c: 'C1' },
      { b: 'B2', c: 'C2' },
    ])
    expect(rows[0].b).toBe('')
  })
})
