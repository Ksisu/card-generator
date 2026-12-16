// Bundled fonts (no CDN): Latin and Latin Extended (for Hungarian ő/ű) subsets,
// regular and bold. They are registered with the FontFace API so only the woff2 files
// are inlined into the single-file build.
import loraLatin400 from '@fontsource/lora/files/lora-latin-400-normal.woff2?inline'
import loraLatin700 from '@fontsource/lora/files/lora-latin-700-normal.woff2?inline'
import loraExt400 from '@fontsource/lora/files/lora-latin-ext-400-normal.woff2?inline'
import loraExt700 from '@fontsource/lora/files/lora-latin-ext-700-normal.woff2?inline'
import openSansLatin400 from '@fontsource/open-sans/files/open-sans-latin-400-normal.woff2?inline'
import openSansLatin700 from '@fontsource/open-sans/files/open-sans-latin-700-normal.woff2?inline'
import openSansExt400 from '@fontsource/open-sans/files/open-sans-latin-ext-400-normal.woff2?inline'
import openSansExt700 from '@fontsource/open-sans/files/open-sans-latin-ext-700-normal.woff2?inline'
import robotoLatin400 from '@fontsource/roboto/files/roboto-latin-400-normal.woff2?inline'
import robotoLatin700 from '@fontsource/roboto/files/roboto-latin-700-normal.woff2?inline'
import robotoExt400 from '@fontsource/roboto/files/roboto-latin-ext-400-normal.woff2?inline'
import robotoExt700 from '@fontsource/roboto/files/roboto-latin-ext-700-normal.woff2?inline'

const LATIN =
  'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
const LATIN_EXT =
  'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF'

const FACES: [family: string, weight: string, range: string, url: string][] = [
  ['Open Sans', '400', LATIN, openSansLatin400],
  ['Open Sans', '700', LATIN, openSansLatin700],
  ['Open Sans', '400', LATIN_EXT, openSansExt400],
  ['Open Sans', '700', LATIN_EXT, openSansExt700],
  ['Roboto', '400', LATIN, robotoLatin400],
  ['Roboto', '700', LATIN, robotoLatin700],
  ['Roboto', '400', LATIN_EXT, robotoExt400],
  ['Roboto', '700', LATIN_EXT, robotoExt700],
  ['Lora', '400', LATIN, loraLatin400],
  ['Lora', '700', LATIN, loraLatin700],
  ['Lora', '400', LATIN_EXT, loraExt400],
  ['Lora', '700', LATIN_EXT, loraExt700],
]

/** Resolves once every bundled font face is loaded (or failed), so text can be measured. */
export const fontsReady: Promise<void> = Promise.allSettled(
  FACES.map(([family, weight, unicodeRange, url]) => {
    const face = new FontFace(family, `url(${url}) format('woff2')`, { weight, unicodeRange, display: 'block' })
    document.fonts.add(face)
    return face.load()
  }),
).then(() => undefined)
