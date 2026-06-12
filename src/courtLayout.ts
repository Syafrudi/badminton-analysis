/** Skala 100 unit = 1 meter (dimensi resmi BWF) */
const SCALE = 100

export const COURT = {
  halfDepth: 6.7 * SCALE,
  doublesWidth: 6.1 * SCALE,
  singlesInset: 0.46 * SCALE,
  shortService: 1.98 * SCALE,
  doublesLongService: 5.94 * SCALE,
  border: 14,
  padding: { top: 24, bottom: 12, left: 12, right: 12 },
} as const

export const doublesLeft = COURT.padding.left + COURT.border
export const doublesRight = doublesLeft + COURT.doublesWidth
export const singlesLeft = doublesLeft + COURT.singlesInset
export const singlesRight = doublesRight - COURT.singlesInset
export const doublesWidth = COURT.doublesWidth
export const courtTop = COURT.padding.top + COURT.border
export const courtBottom = courtTop + COURT.halfDepth
export const centerX = doublesLeft + COURT.doublesWidth / 2

export const SVG_WIDTH = COURT.padding.left + COURT.border * 2 + COURT.doublesWidth + COURT.padding.right
export const SVG_HEIGHT = COURT.padding.top + COURT.border * 2 + COURT.halfDepth + COURT.padding.bottom

export const shortServiceY = courtTop + COURT.shortService
export const doublesLongServiceY = courtTop + COURT.doublesLongService

export function pctToSvg(xPct: number, yPct: number) {
  return {
    x: doublesLeft + (xPct / 100) * doublesWidth,
    y: courtTop + (yPct / 100) * COURT.halfDepth,
  }
}

export function svgToPct(svgX: number, svgY: number) {
  const x = ((svgX - doublesLeft) / doublesWidth) * 100
  const y = ((svgY - courtTop) / COURT.halfDepth) * 100
  return {
    x: Math.max(0, Math.min(100, x)),
    y: Math.max(0, Math.min(100, y)),
  }
}
