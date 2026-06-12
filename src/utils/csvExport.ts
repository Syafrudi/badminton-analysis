import type { PlayerProfile, ShotRecord } from '../types'

export function exportToCsv(shots: ShotRecord[], player: PlayerProfile): void {
  const headers = [
    'No', 'Nama', 'Level', 'Reli', 'Detik Reli', 'Waktu',
    'Pukulan Lawan', 'X (%)', 'Y (%)', 'Balasan', 'Sisi', 'Kondisi', 'Hasil',
  ]
  const rows = shots.map((shot, i) => [
    String(i + 1),
    player.name,
    player.level,
    String(shot.rallyNumber),
    String(shot.rallyElapsedSec),
    shot.timestamp,
    shot.opponentShot ?? '-',
    shot.x.toFixed(1),
    shot.y.toFixed(1),
    shot.shotType,
    shot.grip,
    shot.condition,
    shot.result,
  ])

  const csvContent = [headers, ...rows]
    .map((row) => row.map((cell) => `"${cell}"`).join(','))
    .join('\n')

  const safeName = player.name.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase()
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `badminton-${safeName}-${new Date().toISOString().slice(0, 10)}.csv`
  link.click()
  URL.revokeObjectURL(url)
}
