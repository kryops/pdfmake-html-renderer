import {
  Style,
  TableOfContent,
  TableCellProperties,
  ContentColumns,
  CanvasLineCap,
} from 'pdfmake/interfaces'

// Types updates not yet released to DefinitelyTyped
declare module 'pdfmake/interfaces' {
  interface Style {
    /** How `lineHeight` is applied. Defaults to `'fontHeight'`. */
    lineHeightMode?: 'fontHeight' | 'css' | undefined
  }

  interface SizeConstraints {
    minWidth?: number | undefined
    maxWidth?: number | undefined
    minHeight?: number | undefined
    maxHeight?: number | undefined
  }

  interface ContentImage extends SizeConstraints {}
  interface ContentSvg extends SizeConstraints {}

  interface Dash {
    /** Offset of the dash pattern in `pt`. Defaults to `0`. */
    phase?: number | undefined
  }

  interface CanvasRect {
    lineCap?: CanvasLineCap | undefined
  }

  interface CanvasEllipse {
    lineCap?: CanvasLineCap | undefined
  }
}
