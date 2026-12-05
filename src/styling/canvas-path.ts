/** Number of arguments per path command */
const argumentCounts: Record<string, number> = {
  M: 2,
  L: 2,
  H: 1,
  V: 1,
  C: 6,
  S: 4,
  Q: 4,
  T: 2,
  A: 7,
  Z: 0,
}

/**
 * Measures the extent of SVG path data for canvas `path` elements: the largest
 * x and y coordinates of all drawn segments (like pdfmake, points that are
 * only moved to don't count).
 *
 * Curves are bounded by their control points and arcs by their endpoints plus
 * the radius, so the result may be larger than pdfmake's exact measurement.
 */
export function measurePath(d: string): { width: number; height: number } {
  const tokens = d.match(/[a-z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) ?? []
  let width = -Infinity
  let height = -Infinity
  const extend = (x: number, y: number) => {
    width = Math.max(width, x)
    height = Math.max(height, y)
  }

  let x = 0
  let y = 0
  let startX = 0
  let startY = 0
  // last control point, reflected by S and T
  let controlX = 0
  let controlY = 0
  let command = ''
  let index = 0

  while (index < tokens.length) {
    if (/[a-z]/i.test(tokens[index]!)) command = tokens[index++]!
    // further coordinate pairs after a moveto are linetos
    else if (command === 'M') command = 'L'
    else if (command === 'm') command = 'l'

    const upper = command.toUpperCase()
    const count = argumentCounts[upper]
    if (count === undefined) break
    const args = tokens.slice(index, index + count).map(Number)
    index += count
    if (args.length < count) break

    const relative = command !== upper
    const ox = relative ? x : 0
    const oy = relative ? y : 0
    // absolute coordinates of the points given as (x, y) pairs
    const points: [number, number][] = []
    for (let i = 0; i + 1 < count; i += 2) {
      points.push([args[i]! + ox, args[i + 1]! + oy])
    }

    let endX = x
    let endY = y
    // the control point that a following S or T reflects
    let nextControl: [number, number] | undefined
    switch (upper) {
      case 'M':
        ;[[endX, endY]] = points as [[number, number]]
        startX = endX
        startY = endY
        break
      case 'H':
        endX = args[0]! + ox
        break
      case 'V':
        endY = args[0]! + oy
        break
      case 'Z':
        endX = startX
        endY = startY
        break
      case 'A': {
        endX = args[5]! + ox
        endY = args[6]! + oy
        const radius = Math.max(Math.abs(args[0]!), Math.abs(args[1]!))
        extend(Math.max(x, endX) + radius, Math.max(y, endY) + radius)
        break
      }
      default: {
        // L, C, S, Q, T: the last pair is the end point
        ;[endX, endY] = points[points.length - 1]!
        if (upper === 'S' || upper === 'T') {
          points.unshift([2 * x - controlX, 2 * y - controlY])
        }
        // the control point before the end point (Q and T have only one)
        if (upper !== 'L') nextControl = points[points.length - 2]
        points.forEach(([px, py]) => extend(px, py))
      }
    }

    if (upper !== 'M') extend(x, y)
    if (upper !== 'M' && upper !== 'Z') extend(endX, endY)

    ;[controlX, controlY] = nextControl ?? [endX, endY]
    x = endX
    y = endY
  }

  return {
    width: width === -Infinity ? 0 : width,
    height: height === -Infinity ? 0 : height,
  }
}
