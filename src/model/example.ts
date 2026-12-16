import logo from '../assets/example-logo.svg?inline'
import type { Lang } from '../i18n'
import type { Row } from './rows'
import { blankTemplate, createImage, createText, type Template } from './template'

const TEAL = '#1f7a7a'

const COPY = {
  hu: {
    name: 'Példa névkártya',
    logo: 'Logó',
    fullName: 'Teljes név',
    nickname: 'Becenév',
    nicknameOnly: 'Csak becenév',
    footer1: 'Lábléc 1',
    footer2: 'Lábléc 2',
    footer1Text: 'PÉLDA KONFERENCIA 2027',
    footer2Text: 'SZERVEZŐ CSAPAT',
    sampleName: 'Példa János',
    sampleNick: 'Jani',
    rows: [
      ['Példa Anna', 'Anna', ''],
      ['Minta József', 'Józsi', ''],
      ['Teszt Katalin Mária', '', ''],
      ['', '', 'Pista bácsi'],
    ],
  },
  en: {
    name: 'Example name card',
    logo: 'Logo',
    fullName: 'Full name',
    nickname: 'Nickname',
    nicknameOnly: 'Nickname only',
    footer1: 'Footer 1',
    footer2: 'Footer 2',
    footer1Text: 'EXAMPLE CONFERENCE 2027',
    footer2Text: 'ORGANIZING TEAM',
    sampleName: 'John Example',
    sampleNick: 'Johnny',
    rows: [
      ['Anna Example', 'Anna', ''],
      ['Joseph Sample', 'Joe', ''],
      ['Katherine Mary Test', '', ''],
      ['', '', 'Uncle Steve'],
    ],
  },
}

const FIELD_IDS = ['full-name', 'nickname', 'nickname-only']

/**
 * A name card: logo on the left, the name above the nickname on the right, two footer
 * lines at the bottom. Cards with only a nickname use the third field, which spans the
 * whole name area and is centred.
 */
export function exampleTemplate(lang: Lang): Template {
  const c = COPY[lang]
  const nameText = { fontFamily: 'Lora', color: '#1d2b2b', uppercase: true, field: true }
  const footer = { x: 2.5, width: 85.5, height: 5, fontSize: 12, fontFamily: 'Lora', color: TEAL, field: false }
  const elements = [
    createImage({ id: 'logo', label: c.logo, src: logo, x: 5, y: 10, width: 25, height: 25 }),
    createText({
      ...nameText,
      id: FIELD_IDS[0],
      label: c.fullName,
      text: c.sampleName,
      x: 32.5,
      y: 2.5,
      width: 55.5,
      height: 20.25,
      fontSize: 14.25,
    }),
    createText({
      ...nameText,
      id: FIELD_IDS[1],
      label: c.nickname,
      text: c.sampleNick,
      x: 32.5,
      y: 22.75,
      width: 55.5,
      height: 20.25,
      fontSize: 28.5,
      valign: 'top',
      autoShrink: true,
    }),
    createText({
      ...nameText,
      id: FIELD_IDS[2],
      label: c.nicknameOnly,
      text: '',
      x: 32.5,
      y: 2.5,
      width: 55.5,
      height: 40.5,
      fontSize: 28.5,
      autoShrink: true,
    }),
    createText({ ...footer, id: 'footer-1', label: c.footer1, text: c.footer1Text, y: 43 }),
    createText({ ...footer, id: 'footer-2', label: c.footer2, text: c.footer2Text, y: 48 }),
  ] satisfies Template['elements']
  return { ...blankTemplate(c.name), card: { width: 90.5, height: 55.5, background: '#ffffff' }, elements }
}

export function exampleRows(lang: Lang): Row[] {
  return COPY[lang].rows.map((cells) => Object.fromEntries(FIELD_IDS.map((id, i) => [id, cells[i]])))
}

