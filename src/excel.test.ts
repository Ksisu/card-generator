import { describe, expect, it } from 'vitest'
import { rowsFromXlsx, xlsxFromRows } from './excel'

describe('excel', () => {
  it('writes and reads back a sheet', async () => {
    const rows = [
      ['Teljes név', 'Becenév', 'Csak becenév'],
      ['Példa Anna', 'Anna', ''],
      ['', '', 'Pista bácsi'],
    ]
    const blob = await xlsxFromRows(rows)
    const back = await rowsFromXlsx(blob)
    expect(back.map((r) => r.map((c) => c ?? ''))).toEqual(rows)
  })
})
