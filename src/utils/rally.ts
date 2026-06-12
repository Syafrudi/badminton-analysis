import type { ShotRecord } from '../types'

/** Jeda antar pukulan pemain >30 detik dianggap reli/poin baru (cocok ganda) */
const RALLY_GAP_MS = 30_000

export function computeRallyMeta(
  existingShots: ShotRecord[],
  now: number = Date.now(),
): { rallyNumber: number; rallyElapsedSec: number } {
  if (existingShots.length === 0) {
    return { rallyNumber: 1, rallyElapsedSec: 0 }
  }

  const sorted = [...existingShots].sort((a, b) => a.timestamp.localeCompare(b.timestamp))
  const last = sorted[sorted.length - 1]
  const lastTime = new Date(last.timestamp).getTime()

  if (now - lastTime > RALLY_GAP_MS) {
    return { rallyNumber: last.rallyNumber + 1, rallyElapsedSec: 0 }
  }

  const rallyShots = sorted.filter((s) => s.rallyNumber === last.rallyNumber)
  const rallyStart = new Date(rallyShots[0].timestamp).getTime()

  return {
    rallyNumber: last.rallyNumber,
    rallyElapsedSec: Math.floor((now - rallyStart) / 1000),
  }
}
