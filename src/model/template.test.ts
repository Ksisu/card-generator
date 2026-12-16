import { describe, expect, it } from 'vitest'
import { exampleRows, exampleTemplate } from './example'
import { blankTemplate, fieldTexts, parseTemplate, parseTemplateJson, TemplateError } from './template'

describe('parseTemplate', () => {
  it('round-trips the example template through JSON', () => {
    const tpl = exampleTemplate('en')
    expect(parseTemplateJson(JSON.stringify(tpl))).toEqual(tpl)
  })

  it('fills in defaults and drops unknown element types', () => {
    const tpl = parseTemplate({
      format: 'card-generator-template',
      version: 1,
      elements: [{ type: 'text', id: 'x', text: 'Hi' }, { type: 'video' }, { type: 'image', opacity: 5 }],
    })
    expect(tpl.card).toEqual(blankTemplate().card)
    expect(tpl.layout).toEqual(blankTemplate().layout)
    expect(tpl.elements).toHaveLength(2)
    expect(tpl.elements[0]).toMatchObject({ id: 'x', type: 'text', text: 'Hi', align: 'center', field: true })
    expect(tpl.elements[1]).toMatchObject({ type: 'image', opacity: 1 })
  })

  it('gives duplicate ids new ones', () => {
    const tpl = parseTemplate({
      format: 'card-generator-template',
      version: 1,
      elements: [{ type: 'text', id: 'same' }, { type: 'text', id: 'same' }],
    })
    expect(tpl.elements[0].id).toBe('same')
    expect(tpl.elements[1].id).not.toBe('same')
  })

  it('rejects other files', () => {
    const code = (fn: () => unknown) => {
      try {
        fn()
      } catch (e) {
        return e instanceof TemplateError ? e.code : 'other'
      }
      return 'none'
    }
    expect(code(() => parseTemplateJson('not json'))).toBe('notJson')
    expect(code(() => parseTemplateJson('{"name":"x"}'))).toBe('notTemplate')
    expect(code(() => parseTemplate({ format: 'card-generator-template', version: 99, elements: [] }))).toBe('newerVersion')
  })
})

describe('fieldTexts', () => {
  it('lists the data fields in element order', () => {
    expect(fieldTexts(exampleTemplate('hu')).map((f) => f.label)).toEqual(['Teljes név', 'Becenév', 'Csak becenév'])
  })

  it('has sample rows keyed by the example fields', () => {
    const ids = fieldTexts(exampleTemplate('en')).map((f) => f.id)
    for (const row of exampleRows('en')) expect(Object.keys(row).sort()).toEqual([...ids].sort())
  })
})
