import type { Condition, Grip, PlayerProfile, Result, ShotRecord, ShotType } from '../types'

export interface StatBlock {
  count: number
  pct: number
  successRate: number
  errorRate: number
  winnerRate: number
}

export interface ComboFinding {
  label: string
  detail: string
  total: number
  hit: number
  miss: number
  error: number
  winner: number
}

export interface ResponsePattern {
  label: string
  total: number
  successRate: number
  errorRate: number
}

export interface RallyBucket {
  label: string
  shots: number
  errors: number
  errorRate: number
}

export interface Recommendation {
  finding: string
  recommendation: string
  priority: 'high' | 'medium' | 'low'
}

export interface SessionAnalysis {
  totalShots: number
  totalRallies: number
  sessionMinutes: number
  overall: StatBlock
  results: Record<Result, { count: number; pct: number }>
  grip: Record<Grip, StatBlock>
  condition: Record<Condition, StatBlock>
  shotTypes: Record<ShotType, StatBlock>
  errorTertekanShare: number
  comboFindings: ComboFinding[]
  responsePatterns: ResponsePattern[]
  rallyBuckets: RallyBucket[]
  recommendations: Recommendation[]
}

function pct(n: number, total: number) {
  return total === 0 ? 0 : Math.round((n / total) * 100)
}

function buildStat(shots: ShotRecord[]): StatBlock {
  const count = shots.length
  const hit = shots.filter((s) => s.result === 'Hit').length
  const miss = shots.filter((s) => s.result === 'Miss').length
  const error = shots.filter((s) => s.result === 'Error').length
  const winner = shots.filter((s) => s.result === 'Winner').length
  const success = hit + winner
  const fail = miss + error

  return {
    count,
    pct: 0,
    successRate: pct(success, count),
    errorRate: pct(fail, count),
    winnerRate: pct(winner, count),
  }
}

function groupBy<T extends string>(shots: ShotRecord[], key: (s: ShotRecord) => T): Record<T, ShotRecord[]> {
  const map = {} as Record<T, ShotRecord[]>
  for (const shot of shots) {
    const k = key(shot)
    if (!map[k]) map[k] = []
    map[k].push(shot)
  }
  return map
}

function buildRallyBuckets(shots: ShotRecord[]): RallyBucket[] {
  if (shots.length === 0) return []

  const buckets = [
    { label: '0–5 detik', min: 0, max: 5 },
    { label: '5–10 detik', min: 5, max: 10 },
    { label: '10–15 detik', min: 10, max: 15 },
    { label: '15+ detik', min: 15, max: Infinity },
  ]

  return buckets.map(({ label, min, max }) => {
    const inBucket = shots.filter((s) => s.rallyElapsedSec >= min && s.rallyElapsedSec < max)
    const errors = inBucket.filter((s) => s.result === 'Miss' || s.result === 'Error').length
    return {
      label,
      shots: inBucket.length,
      errors,
      errorRate: pct(errors, inBucket.length),
    }
  })
}

function buildResponsePatterns(shots: ShotRecord[]): ResponsePattern[] {
  const withOpponent = shots.filter((s) => s.opponentShot !== null)
  const grouped = new Map<string, ShotRecord[]>()

  for (const shot of withOpponent) {
    const key = `${shot.opponentShot} → ${shot.shotType}`
    if (!grouped.has(key)) grouped.set(key, [])
    grouped.get(key)!.push(shot)
  }

  return [...grouped.entries()]
    .map(([label, list]) => {
      const stat = buildStat(list)
      return { label, total: list.length, successRate: stat.successRate, errorRate: stat.errorRate }
    })
    .filter((p) => p.total >= 2)
    .sort((a, b) => b.total - a.total)
}

function generateRecommendations(
  shots: ShotRecord[],
  grip: Record<Grip, StatBlock>,
  condition: Record<Condition, StatBlock>,
  shotTypes: Record<ShotType, StatBlock>,
  comboFindings: ComboFinding[],
  responsePatterns: ResponsePattern[],
  rallyBuckets: RallyBucket[],
  errorTertekanShare: number,
): Recommendation[] {
  const recs: Recommendation[] = []

  const dropToSmash = responsePatterns.find((p) => p.label === 'Dropshot → Smash')
  if (dropToSmash && dropToSmash.total >= 3 && dropToSmash.errorRate >= 50) {
    const tertekanCount = shots.filter(
      (s) => s.opponentShot === 'Dropshot' && s.shotType === 'Smash' && s.condition === 'Tertekan',
    ).length
    recs.push({
      priority: 'high',
      finding: `Lawan Dropshot → Pemain Smash: ${dropToSmash.total}x, error rate ${dropToSmash.errorRate}%${tertekanCount >= 2 ? `, ${tertekanCount}x saat Tertekan` : ''}.`,
      recommendation: 'Perbaiki transisi bertahan ke menyerang. Latih agility depan-belakang, split-step, dan timing smash setelah menerima dropshot.',
    })
  }

  const smashToClear = responsePatterns.find((p) => p.label === 'Smash → Clear')
  if (smashToClear && smashToClear.total >= 3 && smashToClear.errorRate >= 40) {
    recs.push({
      priority: 'high',
      finding: `Lawan Smash → Pemain Clear: ${smashToClear.total}x, error rate ${smashToClear.errorRate}%.`,
      recommendation: 'Latih defensive clear under pressure — footwork ke belakang lebih cepat dan kontrol panjang pukulan.',
    })
  }

  const fh = grip.Forehand
  const bh = grip.Backhand
  if (bh.count >= 5 && bh.errorRate >= fh.errorRate + 15) {
    recs.push({
      priority: 'high',
      finding: `Backhand error rate ${bh.errorRate}% vs forehand ${fh.errorRate}% (${bh.count} pukulan).`,
      recommendation: 'Fokus latihan ketepatan backhand, kekuatan pergelangan tangan, dan around-the-head forehand.',
    })
  }

  const tertekan = condition.Tertekan
  const stabil = condition.Stabil
  if (tertekan.count >= 5 && tertekan.errorRate >= stabil.errorRate + 20) {
    recs.push({
      priority: 'high',
      finding: `${errorTertekanShare}% error saat Tertekan (rate ${tertekan.errorRate}% vs Stabil ${stabil.errorRate}%).`,
      recommendation: 'Masalah utama kemungkinan footwork dan keseimbangan. Latih shadow footwork dan agility.',
    })
  }

  const bhClear = comboFindings.find((c) => c.label === 'Backhand Clear')
  if (bhClear && bhClear.total >= 3 && bhClear.miss + bhClear.error >= Math.ceil(bhClear.total * 0.5)) {
    recs.push({
      priority: 'medium',
      finding: `Backhand Clear: ${bhClear.total}x — ${bhClear.hit} hit, ${bhClear.miss} tanggung, ${bhClear.error} error.`,
      recommendation: 'Latih kekuatan pergelangan tangan backhand atau hindari backhand di area belakang.',
    })
  }

  const longRally = rallyBuckets.find((b) => b.label === '15+ detik')
  if (longRally && longRally.shots >= 3 && longRally.errorRate >= 40) {
    recs.push({
      priority: 'medium',
      finding: `Error rate ${longRally.errorRate}% pada pukulan di detik 15+ reli (${longRally.errors} error dari ${longRally.shots} pukulan).`,
      recommendation: 'Indikasi penurunan stamina di reli panjang. Tambahkan latihan interval kardio dan footwork under fatigue.',
    })
  }

  const weakest = (Object.entries(shotTypes) as [ShotType, StatBlock][])
    .filter(([, s]) => s.count >= 4)
    .sort((a, b) => b[1].errorRate - a[1].errorRate)[0]

  if (weakest && weakest[1].errorRate >= 40) {
    recs.push({
      priority: 'medium',
      finding: `Pukulan ${weakest[0]} error rate tertinggi: ${weakest[1].errorRate}% (${weakest[1].count}x).`,
      recommendation: `Evaluasi teknik ${weakest[0]} — drill berulang dengan fokus konsistensi.`,
    })
  }

  if (recs.length === 0 && shots.length > 0) {
    recs.push({
      priority: 'low',
      finding: 'Belum teridentifikasi pola dominan. Catat lebih banyak dengan data pukulan lawan.',
      recommendation: 'Lanjutkan 1–2 set lagi, pastikan tap "Reli Baru" tiap poin dan isi pukulan lawan.',
    })
  }

  return recs
}

export function analyzeSession(shots: ShotRecord[]): SessionAnalysis {
  const total = shots.length
  const overall = buildStat(shots)
  overall.pct = 100

  const results: SessionAnalysis['results'] = {
    Hit: { count: 0, pct: 0 },
    Miss: { count: 0, pct: 0 },
    Error: { count: 0, pct: 0 },
    Winner: { count: 0, pct: 0 },
  }
  for (const shot of shots) results[shot.result].count++
  for (const r of Object.keys(results) as Result[]) results[r].pct = pct(results[r].count, total)

  const gripGrouped = groupBy(shots, (s) => s.grip)
  const grip = {
    Forehand: { ...buildStat(gripGrouped.Forehand ?? []), pct: pct((gripGrouped.Forehand ?? []).length, total) },
    Backhand: { ...buildStat(gripGrouped.Backhand ?? []), pct: pct((gripGrouped.Backhand ?? []).length, total) },
  }

  const condGrouped = groupBy(shots, (s) => s.condition)
  const condition = {
    Stabil: { ...buildStat(condGrouped.Stabil ?? []), pct: pct((condGrouped.Stabil ?? []).length, total) },
    Tertekan: { ...buildStat(condGrouped.Tertekan ?? []), pct: pct((condGrouped.Tertekan ?? []).length, total) },
  }

  const shotGrouped = groupBy(shots, (s) => s.shotType)
  const shotTypes = {} as Record<ShotType, StatBlock>
  const allTypes: ShotType[] = ['Smash', 'Dropshot', 'Clear', 'Netting', 'Drive', 'Servis', 'Lob', 'Chop', 'Push']
  for (const t of allTypes) {
    const list = shotGrouped[t] ?? []
    shotTypes[t] = { ...buildStat(list), pct: pct(list.length, total) }
  }

  const allErrors = shots.filter((s) => s.result === 'Miss' || s.result === 'Error')
  const errorTertekanShare = pct(allErrors.filter((s) => s.condition === 'Tertekan').length, allErrors.length)

  const comboKeys: { label: string; filter: (s: ShotRecord) => boolean }[] = [
    { label: 'Backhand Clear', filter: (s) => s.grip === 'Backhand' && s.shotType === 'Clear' },
    { label: 'Lawan Dropshot → Smash', filter: (s) => s.opponentShot === 'Dropshot' && s.shotType === 'Smash' },
    { label: 'Lawan Smash → Clear', filter: (s) => s.opponentShot === 'Smash' && s.shotType === 'Clear' },
    { label: 'Netting Tertekan', filter: (s) => s.shotType === 'Netting' && s.condition === 'Tertekan' },
  ]

  const comboFindings: ComboFinding[] = []
  for (const { label, filter } of comboKeys) {
    const matched = shots.filter(filter)
    if (matched.length === 0) continue
    comboFindings.push({
      label,
      detail: `${matched.length} pukulan`,
      total: matched.length,
      hit: matched.filter((s) => s.result === 'Hit').length,
      miss: matched.filter((s) => s.result === 'Miss').length,
      error: matched.filter((s) => s.result === 'Error').length,
      winner: matched.filter((s) => s.result === 'Winner').length,
    })
  }

  const responsePatterns = buildResponsePatterns(shots)
  const rallyBuckets = buildRallyBuckets(shots)
  const totalRallies = new Set(shots.map((s) => s.rallyNumber)).size

  const timestamps = shots.map((s) => new Date(s.timestamp).getTime())
  const sessionMinutes =
    timestamps.length >= 2
      ? Math.max(1, Math.round((Math.max(...timestamps) - Math.min(...timestamps)) / 60000))
      : 1

  const recommendations = generateRecommendations(
    shots, grip, condition, shotTypes, comboFindings, responsePatterns, rallyBuckets, errorTertekanShare,
  )

  return {
    totalShots: total,
    totalRallies,
    sessionMinutes,
    overall,
    results,
    grip,
    condition,
    shotTypes,
    errorTertekanShare,
    comboFindings,
    responsePatterns,
    rallyBuckets,
    recommendations,
  }
}

export function formatPlayerSummary(player: PlayerProfile, analysis: SessionAnalysis) {
  return `${player.name} (${player.level}) — ${analysis.totalShots} pukulan, ${analysis.totalRallies} reli`
}
