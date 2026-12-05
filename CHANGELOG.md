# Changelog

## v0.4.6 - 2026-12-05

- Added support for the `x` and `y` offsets of `path` elements in `canvas`
- Fixed `canvas` elements not reserving space for `path` elements
- Fixed list markers not following the alignment of centered or right-aligned lists
- Fixed explicit line breaks and spaces being removed from text with `noWrap`

## v0.4.5 - 2026-11-20

- Added support for tiling patterns in `canvas` fills and table cells (`fillColor`, `overlayPattern`)
- Added support for `path` elements and the dash `phase` in `canvas`
- Fixed style objects in `style` arrays (e.g. `style: ['header', { bold: true }]`) being ignored, also for `textStyle` of the table of contents
- Fixed short hex colors (e.g. `#ccc`) being ignored for `fillColor`, and made color names case-insensitive
- Fixed `'star'` table column widths in cells
- Fixed snaking columns being wider than the surrounding content when using `columnGap`
- Fixed alignment of markers for ordered lists
- Fixed the marker width of ordered lists not taking a custom `counter` into account
- Fixed `extends` of named styles being ignored for `textStyle` of the table of contents
- Fixed the `id` of table of contents items being replaced, which broke references to it
- Fixed `id`, `tocItem`, `textReference` and `pageReference` not working for content inside a `section`
- Fixed images and SVGs with `fit` being aligned according to the `fit` box instead of their actual size
- Fixed SVGs that declare only other namespaces (e.g. `xmlns:xlink`) not being rendered
- Fixed `canvas` gradients with a single color
- Fixed `linearGradient` being applied to `canvas` polylines (pdfmake only supports it for rectangles and ellipses)
- Fixed closed `canvas` polylines (`closePath` or same first and last point) not joining the lines at the starting point
- Fixed `lineCap` being ignored for `canvas` rectangles and ellipses
- Fixed `canvas` elements with `lineWidth: 0` not being drawn with a width of 1 like in pdfmake
- Fixed watermark `opacity: 0` being ignored
- Fixed the watermark inheriting properties other than `font` from `defaultStyle` (e.g. `bold`, `italics`, `characterSpacing`)

## v0.4.4 - 2026-11-16

- Added support for `minWidth`, `maxWidth`, `minHeight` and `maxHeight` on images
- Added support for `fontFeatures`
- Fixed named page sizes (e.g. `pageSize: 'A5'`) being rendered as squares, and made them case-insensitive
- Fixed content being limited to the short side of the page in landscape orientation
- Fixed the height of headers and footers for numeric and `[horizontal, vertical]` `pageMargins`
- Fixed `defaultStyle` being ignored in `mode: 'fluid'`
- Fixed content being limited to the page width in `mode: 'fluid'`
- Fixed `alignment` being ignored for `image`, `svg` and `canvas`
- Fixed images and SVGs without explicit size being rendered at 75% of their size (pdfmake interprets pixels as points)
- Fixed gradients of different `canvas` elements overriding each other
- Fixed `fillColor` from a named `style` on a table cell being ignored
- Fixed `null` table cells breaking the whole table, and number/boolean cells being rendered empty
- Fixed layout borders (`vLineWidth`, `hLineWidth`, etc.) of table cells with `colSpan` or `rowSpan`
- Fixed empty (`{}`, `null`) and boolean content nodes being rendered as "Unknown"
- Fixed reversed ordered lists starting at a too high number when they contain nested lists
- Fixed ordered lists nested in reversed lists counting down
- Fixed `decorationThickness`, `decorationColor` and `decorationStyle` of text fragments being ignored when the `decoration` is set on the parent, and fragments with their own `decoration` also getting the decoration of the parent
- Fixed `*` table columns not having the same width (when the table has no `auto` columns)
- Fixed percentage column widths with `columnGap` being calculated from the width including the gaps
- Fixed empty text (`{ text: '' }`, `''`) and empty table cells not creating an empty line like in pdfmake
- Fixed long words overflowing instead of being broken
- Tabs are now expanded to four spaces, like in pdfmake

## v0.4.3 - 2026-11-01

- Added support for `tableAlignment`
- Switched to trusted publishing via GitHub Actions

## v0.4.2 - 2026-08-19

- Fixed QR code background defaulting to transparent instead of white (regression in 0.4.1)
- Fixed section margins, added support for `pageMargins: 'inherit'`
- Fixed some changes to a document not being reflected in the rendered output
- Added `sideEffects` to package.json for better tree-shaking

## v0.4.1 - 2026-07-13

- Added support for server-side rendering of QR Codes
- Fixed using `mount`/`unmount` from the `svelte` module (still re-exported from `pdfmake-html-renderer`)
- Fixed using `render` from `svelte/server` (still re-exported from `pdfmake-html-renderer/server`)

## v0.4.0 - 2026-04-12

- **[BREAKING]** Updated to Svelte 5
  - The component API for rendering from other frameworks or VanillaJS was replaced
    - Now requires `mount`/`unmount` from `pdfmake-html-renderer`
  - The global build was replaced with a `/standalone` export, which bundles Svelte's `mount` and `unmount`
  - The server-side rendering API was adapted following Svelte's changes
    - Requires using `render` from `pdfmake-html-renderer/server`
    - Now returns `body`+`head` instead of `html`+`css`
  - See the `/examples` folder for updated examples

## v0.3.3 - 2026-03-17

- Added support for style `extends`
- Added support for `verticalAlignment` on table cells
- Added partial support for `snakingColumns` in columns
- Fixed invalid table layout styles for server-side rendering
- Fixed styling issues around `0`, `undefined` and `null` values
- Fixed rendering SVG images without `xmlns` attribute

## v0.3.2 - 2026-01-31

- Added support for `section` elements
- Added support for `wordBreak: 'break-all'`
- Added support for `markerColor` in list items
- Added support for `SVGElement` values in `svg` elements
- Added support for ToC `hideEmpty`, `sortBy`, `sortLocale`
- Added support for `decorationThickness`
- Fixed invalid HTML nesting for server-side rendering leading to incorrect styles

## v0.3.1 - 2024-08-25

- Fixed canvas element not displayed if its height or width is based on the line width only (#5)

## v0.3.0 - 2024-02-04

- **[MAYBE BREAKING]** Switched to `@sveltejs/package` and conditional package exports
- Added support for `decoration` arrays
- Added support for QR code `padding`

## v0.2.0 - 2023-10-04

- **[MAYBE BREAKING]** Updated to Svelte 4

## v0.1.4 - 2022-12-03

- Fixed publishing of the Node.js bundle
- Fixed usage within Svelte projects by including the sources into the published package

## v0.1.3 - 2022-12-03

Features

- Added support inline style objects in style reference arrays
- Added support for complex image definition objects
- Added support for single-side margins (e.g. `marginLeft`)
- Added support for `preserveTrailingSpaces`
- Added support for new `pageBreak` values `...Odd` / `...Even`
- Added support for multiple ToCs
- Added support for `lineJoin` and `strokeOpacity` on canvas elements
- Made renderer more resilient to avoid crashes for invalid content

Bug Fixes

- Fixed rendering differences between strings/array and text/stack nodes
- Fixed negative margins
- Fixed positive margin affecting the background
- Fixed background for lists, columns, and in `defaultStyle`
- Fixed behaviour around spaces and `preserveLeadingSpaces`
- Fixed inheritance for `leadingIndent`, `fillColor`/`fillOpacity`, `columnGap`, and `noWrap`
- Fixed applying anchor styles in text references
- Fixed `noWrap` in table cell with fixed width
- Fixed edge cases around table borders
- Fixed `pageOrientation` if the page width is larger than its height
- Fixed printing `undefined` as watermark text
- Fixed custom ordered list item counter with non-decimal list type
- Fixed rendering a stroke for a filled canvas polyline
- Fixed computing the height of a canvas ellipse without `r2` set

Internal

- Switched build tooling to Vite

## v0.1.2 - 2022-05-22

Features

- Handle tiling pattern syntax (tiling patterns are ignored)

Bug Fixes

- Fixed default watermark color and opacity
- Fixed `counter: 0` for ordered list items not being applied
- Fixed `type: 'none'` for ordered lists wrongly rendering a separator
- Fixed resetting the type when nesting lists
- Fixed collapsing margins
- Fixed ToC width

## v0.1.1 - 2021-05-26

Features

- Added TypeScript typings for server-side rendering. To use them, switch from `pdfmake-html-renderer/dist/server` to `pdfmake-html-renderer/server`

Bug Fixes

- Fixed link node styles being applied twice, leading to an additional space after the link
- Fixed `noWrap` not being applied correctly
- Fixed `fillOpacity: 0` not being applied correctly
- Fixed rendering of primitive numbers as content
- Fixed page background being rendered in front of the content
- Fixed spaces between text array elements
- Fixed some cases for empty elements and elements containing only spaces
- Fixed using unscoped CSS class names

Internal

- Added visual regression tests

## v0.1.0 - 2021-05-08

Initial Release
