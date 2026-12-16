import { createContext, useContext } from 'react'

export const en = {
  appName: 'Card generator',
  stepTemplate: 'Template',
  stepData: 'Data',
  stepLayout: 'Layout & print',
  language: 'Language',
  undo: 'Undo',
  redo: 'Redo',
  back: 'Back',
  next: 'Next',
  saveFailed:
    'Your work could not be saved in the browser, probably because the images are too large. Download the template so you do not lose it.',

  templateName: 'Template name',
  loadExample: 'Example template',
  newBlank: 'Blank template',
  confirmReplace: 'Replace the current template? Changes you have not downloaded will be lost.',
  downloadTemplate: 'Download template',
  loadTemplate: 'Load template',
  error_notJson: 'This file is not a template: it is not valid JSON.',
  error_notTemplate: 'This file is not a card template.',
  error_newerVersion: 'This template was made with a newer version of the app. Reload the page to update it.',
  editorHelp:
    'Drag an element to move it and drag its corner to resize it. Arrow keys nudge the selection by 0.5 mm (with Shift: 5 mm). Hold Alt while dragging to move freely instead of in 0.5 mm steps.',

  card: 'Card',
  width: 'Width (mm)',
  height: 'Height (mm)',
  background: 'Background',

  elements: 'Elements',
  elementsHint: 'Elements lower in the list are drawn on top. Data fields become table columns in this order.',
  addText: 'Add text',
  addImage: 'Add image',
  column: 'column',
  moveBack: 'Send backward',
  moveForward: 'Bring forward',
  duplicate: 'Duplicate',
  delete: 'Delete',
  noElements: 'The card is empty. Add a text or an image to start.',
  untitledText: 'Text',
  untitledImage: 'Image',
  noSelection: 'Select an element on the card or in the list to change its settings.',

  label: 'Name',
  x: 'X (mm)',
  y: 'Y (mm)',
  isField: 'Data field (table column)',
  fieldHint: 'Each card gets its own value, filled in on the Data step. The name above is the column header.',
  text: 'Text',
  sampleText: 'Sample shown in the editor',
  fontSize: 'Font size (pt)',
  fontFamily: 'Font',
  color: 'Color',
  bold: 'Bold',
  italic: 'Italic',
  uppercase: 'Uppercase',
  align: 'Horizontal alignment',
  left: 'Left',
  center: 'Center',
  right: 'Right',
  valign: 'Vertical alignment',
  top: 'Top',
  middle: 'Middle',
  bottom: 'Bottom',
  autoShrink: 'Shrink to fit on one line',
  duplicateLabel: 'Another data field has the same name. Excel columns are matched by name, so give each field its own.',
  chooseImage: 'Choose image',
  replaceImage: 'Replace image',
  opacity: 'Opacity',
  keepAspect: 'Keep aspect ratio',
  imageLoadError: 'This image could not be loaded. Try a PNG, JPEG or SVG file.',

  dataHelp:
    'Each row is one card and each column is a data field of the template. Empty rows are skipped unless you print them as blank cards. You can paste several cells at once from Excel or Google Sheets.',
  rowNumber: '#',
  addRow: 'Add row',
  clearRows: 'Clear table',
  confirmClear: 'Delete every row of the table?',
  deleteRow: 'Delete row',
  downloadExcel: 'Download Excel',
  importExcel: 'Import Excel',
  confirmImport: 'The imported sheet replaces the rows in the table. Continue?',
  importDone: 'Imported {n} rows.',
  importByPosition: 'No column header matched a field name, so the columns were filled in order.',
  importIgnored: 'Columns not used: {list}.',
  importMissing: 'Fields with no column in the file: {list}.',
  importFailed: 'This file could not be read. Choose an .xlsx file.',
  cardCount: 'Cards: {n}',
  printEmptyRows: 'Print empty rows as blank cards',
  noFields:
    'This template has no data fields, so every card is the same. Enter how many to print, or mark a text as a data field on the Template step.',
  copies: 'Copies',

  paper: 'Paper',
  pageSize: 'Paper size',
  custom: 'Custom',
  orientation: 'Orientation',
  portrait: 'Portrait',
  landscape: 'Landscape',
  perPage: '{n} per page',
  spacing: 'Spacing',
  margin: 'Page margin (mm)',
  gapX: 'Column gap (mm)',
  gapY: 'Row gap (mm)',
  centerOnPage: 'Center the cards on the page',
  cutBorder: 'Cutting outline around each card',
  summary: '{perPage} cards fit on a page ({cols} × {rows}). {count} cards need {pages} pages.',
  doesNotFit:
    'The card does not fit on the page. Reduce the margin, choose a larger paper size or switch the orientation.',
  noCards: 'There is nothing to print yet. Fill in at least one row on the Data step.',
  print: 'Print',
  printHelp:
    'Cards print at their real size ({w} × {h} mm). In the print dialog, choose 100% scale (Actual size) and check that the paper is {paper}, {orientation}. Under More settings, set Margins to None: with the default printer margins the browser shrinks the page a little to fit, so the cards come out a few percent smaller. Turn on Background graphics if the card has a colored background.',
}

export type MessageKey = keyof typeof en

const hu: Record<MessageKey, string> = {
  appName: 'Kártya generáló',
  stepTemplate: 'Sablon',
  stepData: 'Adatok',
  stepLayout: 'Elrendezés és nyomtatás',
  language: 'Nyelv',
  undo: 'Visszavonás',
  redo: 'Mégis',
  back: 'Vissza',
  next: 'Tovább',
  saveFailed:
    'A böngésző nem tudta elmenteni a munkát, valószínűleg túl nagyok a képek. Töltsd le a sablont, hogy ne vesszen el.',

  templateName: 'Sablon neve',
  loadExample: 'Példa sablon',
  newBlank: 'Üres sablon',
  confirmReplace: 'Lecseréled a jelenlegi sablont? A le nem töltött módosítások elvesznek.',
  downloadTemplate: 'Sablon letöltése',
  loadTemplate: 'Sablon betöltése',
  error_notJson: 'Ez a fájl nem sablon: nem érvényes JSON.',
  error_notTemplate: 'Ez a fájl nem kártyasablon.',
  error_newerVersion: 'Ez a sablon az alkalmazás újabb verziójával készült. Frissítsd az oldalt.',
  editorHelp:
    'Húzd az elemet a mozgatáshoz, a sarkát pedig a méretezéshez. A nyilak 0,5 mm-rel tolják a kijelölt elemet (Shifttel 5 mm-rel). Alt lenyomásával a húzás nem 0,5 mm-es lépésekben történik.',

  card: 'Kártya',
  width: 'Szélesség (mm)',
  height: 'Magasság (mm)',
  background: 'Háttérszín',

  elements: 'Elemek',
  elementsHint: 'A listában lejjebb lévő elem kerül felülre. Az adatmezők ebben a sorrendben lesznek a táblázat oszlopai.',
  addText: 'Szöveg hozzáadása',
  addImage: 'Kép hozzáadása',
  column: 'oszlop',
  moveBack: 'Hátrébb',
  moveForward: 'Előrébb',
  duplicate: 'Másolat',
  delete: 'Törlés',
  noElements: 'A kártya üres. Adj hozzá szöveget vagy képet.',
  untitledText: 'Szöveg',
  untitledImage: 'Kép',
  noSelection: 'Jelölj ki egy elemet a kártyán vagy a listában a beállításaihoz.',

  label: 'Név',
  x: 'X (mm)',
  y: 'Y (mm)',
  isField: 'Adatmező (táblázat oszlop)',
  fieldHint: 'Minden kártyán más érték, az Adatok lépésben töltöd ki. A fenti név lesz az oszlop fejléce.',
  text: 'Szöveg',
  sampleText: 'Minta a szerkesztőben',
  fontSize: 'Betűméret (pt)',
  fontFamily: 'Betűtípus',
  color: 'Szín',
  bold: 'Félkövér',
  italic: 'Dőlt',
  uppercase: 'Nagybetűs',
  align: 'Vízszintes igazítás',
  left: 'Balra',
  center: 'Középre',
  right: 'Jobbra',
  valign: 'Függőleges igazítás',
  top: 'Fent',
  middle: 'Középen',
  bottom: 'Lent',
  autoShrink: 'Kicsinyítés, hogy egy sorban elférjen',
  duplicateLabel: 'Egy másik adatmezőnek is ez a neve. Az Excel-oszlopokat név szerint párosítjuk, ezért adj mindegyiknek saját nevet.',
  chooseImage: 'Kép kiválasztása',
  replaceImage: 'Kép cseréje',
  opacity: 'Átlátszatlanság',
  keepAspect: 'Arányok megtartása',
  imageLoadError: 'Ezt a képet nem sikerült betölteni. Próbálj PNG, JPEG vagy SVG fájlt.',

  dataHelp:
    'Minden sor egy kártya, minden oszlop a sablon egy adatmezője. Az üres sorokból nem lesz kártya, hacsak nem nyomtatod őket üres kártyaként. Excelből vagy Google Táblázatokból egyszerre több cellát is bemásolhatsz.',
  rowNumber: '#',
  addRow: 'Új sor',
  clearRows: 'Táblázat ürítése',
  confirmClear: 'Törlöd a táblázat összes sorát?',
  deleteRow: 'Sor törlése',
  downloadExcel: 'Excel letöltése',
  importExcel: 'Excel betöltése',
  confirmImport: 'A betöltött táblázat lecseréli a jelenlegi sorokat. Folytatod?',
  importDone: '{n} sor betöltve.',
  importByPosition: 'Egyik oszlopfejléc sem egyezett a mezők nevével, ezért az oszlopokat sorrendben töltöttük be.',
  importIgnored: 'Nem használt oszlopok: {list}.',
  importMissing: 'Mezők, amelyeknek nincs oszlopa a fájlban: {list}.',
  importFailed: 'Ezt a fájlt nem sikerült beolvasni. Válassz .xlsx fájlt.',
  cardCount: 'Kártyák: {n}',
  printEmptyRows: 'Üres sorok nyomtatása üres kártyaként',
  noFields:
    'Ebben a sablonban nincs adatmező, ezért minden kártya egyforma. Add meg, hány darabot nyomtatsz, vagy a Sablon lépésben jelölj meg egy szöveget adatmezőként.',
  copies: 'Darabszám',

  paper: 'Papír',
  pageSize: 'Papírméret',
  custom: 'Egyéni',
  orientation: 'Tájolás',
  portrait: 'Álló',
  landscape: 'Fekvő',
  perPage: '{n}/oldal',
  spacing: 'Térközök',
  margin: 'Oldalmargó (mm)',
  gapX: 'Oszlopköz (mm)',
  gapY: 'Sorköz (mm)',
  centerOnPage: 'Kártyák középre igazítása az oldalon',
  cutBorder: 'Vágóvonal a kártyák körül',
  summary: 'Egy oldalra {perPage} kártya fér ({cols} × {rows}). {count} kártyához {pages} oldal kell.',
  doesNotFit:
    'A kártya nem fér el az oldalon. Csökkentsd a margót, válassz nagyobb papírt, vagy válts tájolást.',
  noCards: 'Még nincs mit nyomtatni. Tölts ki legalább egy sort az Adatok lépésben.',
  print: 'Nyomtatás',
  printHelp:
    'A kártyák valós méretben ({w} × {h} mm) kerülnek a lapra. A nyomtatási ablakban válaszd a 100%-os méretezést (Tényleges méret), és ellenőrizd, hogy a papír {paper}, {orientation}. A További beállítások alatt a Margók legyen Nincs: a nyomtató alapértelmezett margóival a böngésző kicsit lekicsinyíti az oldalt, így a kártyák néhány százalékkal kisebbek lesznek. Színes kártyaháttér esetén kapcsold be a Háttérgrafikák opciót.',
}

export type Lang = 'hu' | 'en'

export const MESSAGES: Record<Lang, Record<MessageKey, string>> = { en, hu }
export const LANG_STORAGE_KEY = 'card-generator-lang'

export function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY)
    if (saved === 'hu' || saved === 'en') return saved
  } catch {
    // Storage may be unavailable; fall back to the browser language.
  }
  return navigator.language?.toLowerCase().startsWith('hu') ? 'hu' : 'en'
}

export type Translate = (key: MessageKey, params?: Record<string, string | number>) => string

export interface I18n {
  lang: Lang
  setLang: (lang: Lang) => void
  t: Translate
  /** Formats a number with the decimal separator of the current language. */
  num: (n: number) => string
}

export const I18nContext = createContext<I18n | null>(null)

export function useI18n(): I18n {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider')
  return ctx
}
