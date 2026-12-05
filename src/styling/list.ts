import type {
  Alignment,
  Content,
  ContentOrderedList,
  ContentUnorderedList,
  OrderedListElement,
  StyleDictionary,
  UnorderedListElement,
} from 'pdfmake/interfaces'
import type { CssDictionary } from './css-dictionary'
import { getStyleString } from './utils'

/** The alignment of a list, from its own properties or its named styles */
function getListAlignment(
  node: ContentUnorderedList | ContentOrderedList,
  styles: StyleDictionary | undefined
): Alignment | undefined {
  if (node.alignment) return node.alignment
  const names = Array.isArray(node.style) ? node.style : [node.style]
  let alignment: Alignment | undefined
  for (const entry of names) {
    const style = typeof entry === 'string' ? styles?.[entry] : entry
    if (style?.alignment) alignment = style.alignment
  }
  return alignment
}

/**
 * pdfmake places the markers of centered or right-aligned lists
 * right before the aligned first line of each item
 */
export function hasAlignedListMarkers(
  node: ContentUnorderedList | ContentOrderedList,
  styles: StyleDictionary | undefined
): boolean {
  const alignment = getListAlignment(node, styles)
  return alignment === 'center' || alignment === 'right'
}

export function getUnorderedListStyleString(
  node: ContentUnorderedList
): string | undefined {
  const style: CssDictionary = {
    'list-style-type': node.type ?? 'disc',
    '--list-type': node.type ?? 'disc',
  }

  if (node.markerColor) style['--marker-color'] = node.markerColor

  return getStyleString(style)
}

export function getUnorderedListEntryStyleString(
  entry: UnorderedListElement
): string | undefined {
  if (!entry.listType && !entry.markerColor) return undefined

  const style: CssDictionary = {}

  if (entry.listType) {
    style['list-style-type'] = entry.listType
    style['--list-type'] = entry.listType
  }

  if (entry.markerColor) {
    style['--marker-color'] = entry.markerColor
  }

  return getStyleString(style)
}

const romanChars: { [key: number]: string | undefined } = {
  1: 'I',
  5: 'V',
  10: 'X',
  50: 'L',
  100: 'C',
  500: 'D',
  1000: 'M',
}

function getRomanChars(num: number, start = 1000): string {
  let chars = ''
  let current = num

  while (current >= start) {
    chars += romanChars[start] ?? ''
    current -= start
  }
  if (current < 1) return chars

  if (current >= start * 0.9) {
    chars += romanChars[start / 10] ?? ''
    chars += romanChars[start] ?? ''
    current -= start * 0.9
  }
  if (current < 1) return chars

  if (current >= start / 2) {
    chars += romanChars[start / 2] ?? ''
    current -= start / 2
  }
  if (current >= start * 0.4) {
    chars += romanChars[start / 10] ?? ''
    chars += romanChars[start / 2] ?? ''
    current -= start * 0.4
  }
  if (current < 1 || start < 10) return chars

  return chars + getRomanChars(current, start / 10)
}

/** Nested lists do not take up a number, they belong to the previous item */
function countNumberedItems(node: ContentOrderedList): number {
  if (!Array.isArray(node.ol)) return 0
  return node.ol.filter(
    item =>
      !(typeof item === 'object' && item && ('ul' in item || 'ol' in item))
  ).length
}

function getMaxCharacters(node: ContentOrderedList): number {
  if (!Array.isArray(node.ol)) return 1

  let largestNumber = (node.start ?? 1) + countNumberedItems(node)
  // +1 to match the off-by-one of largestNumber, which the formulas below rely on
  const counters = node.ol
    .filter(it => typeof it?.counter === 'number')
    .map(it => it.counter! + 1)
  if (counters.length) {
    largestNumber = Math.max(largestNumber, ...counters)
  }

  switch (node.type) {
    case 'upper-alpha':
    case 'lower-alpha':
      return Math.ceil(Math.log(largestNumber) / Math.log(26))
    case 'upper-roman':
    case 'lower-roman':
      return getRomanChars(largestNumber).length
    case 'none':
      return 1
    case 'decimal':
    default:
      return Math.ceil(Math.log10(largestNumber))
  }
}

export function getOrderedListStyleString(node: ContentOrderedList): string {
  // pdfmake applies padding according to the largest number;
  // HTML uses a fixed padding by default
  let characters = getMaxCharacters(node)
  const separator1 =
    node.separator && Array.isArray(node.separator) ? node.separator[0] : ''
  let separator2 = '.'
  if (node.separator) {
    separator2 = Array.isArray(node.separator)
      ? (node.separator[1] ?? '')
      : node.separator
  }

  characters += separator1.length + separator2.length

  const style: CssDictionary = {
    'padding-left': 0.25 + characters * 0.6 + 'em',
    '--marker-width': 0.25 + characters * 0.6 + 'em',
    '--separator1': JSON.stringify(separator1),
    '--separator2': JSON.stringify(separator2 + ' '),
  }

  const listType = node.type ?? 'decimal'
  style['list-style-type'] = listType
  style['--list-type'] = listType

  if (listType === 'none') {
    style['--separator1'] = "''"
    style['--separator2'] = "''"
  }

  if (node.markerColor) style['--marker-color'] = node.markerColor

  const startPosition = node.reversed
    ? (node.start ?? countNumberedItems(node)) + 1
    : (node.start ?? 1) - 1
  if (startPosition !== 0) style['counter-reset'] = `item ${startPosition}`

  return getStyleString(style)
}

export function getOrderedListEntryStyleString(
  entry: OrderedListElement
): string | undefined {
  if (entry.counter == null && !entry.listType && !entry.markerColor)
    return undefined

  const style: CssDictionary = {}

  if (entry.counter != null) {
    style['counter-set'] = 'custom ' + entry.counter
  }

  if (entry.listType) {
    style['list-style-type'] = entry.listType
    style['--list-type'] = entry.listType

    if (entry.listType === 'none') {
      style['--separator1'] = "''"
      style['--separator2'] = "''"
    }
  }

  if (entry.markerColor) {
    style['--marker-color'] = entry.markerColor
  }

  return getStyleString(style)
}
