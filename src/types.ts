export type PlayerLevel =
  | 'A1' | 'A2' | 'A3'
  | 'B1' | 'B2' | 'B3'
  | 'C1' | 'C2' | 'C3'
  | 'D1' | 'D2' | 'D3'
  | 'E'

export interface PlayerProfile {
  name: string
  level: PlayerLevel
}

export const PLAYER_LEVEL_GROUPS: { tier: string; label: string; levels: PlayerLevel[] }[] = [
  { tier: 'A', label: 'Elite / Pro', levels: ['A1', 'A2', 'A3'] },
  { tier: 'B', label: 'Kompetitif', levels: ['B1', 'B2', 'B3'] },
  { tier: 'C', label: 'Klub', levels: ['C1', 'C2', 'C3'] },
  { tier: 'D', label: 'Pemula', levels: ['D1', 'D2', 'D3'] },
  { tier: 'E', label: 'Newbie', levels: ['E'] },
]

export const PLAYER_LEVELS: PlayerLevel[] = PLAYER_LEVEL_GROUPS.flatMap((g) => g.levels)

export const LEVEL_DESC: Record<PlayerLevel, string> = {
  A1: 'Pro / Profesional',
  A2: 'Elite nasional',
  A3: 'Elite regional',
  B1: 'Kompetitif tinggi',
  B2: 'Kompetitif menengah',
  B3: 'Kompetitif pemula',
  C1: 'Klub mahir',
  C2: 'Klub menengah',
  C3: 'Klub pemula',
  D1: 'Pemula berkembang',
  D2: 'Pemula dasar',
  D3: 'Baru mulai',
  E: 'Newbie',
}

export type ShotType =
  | 'Smash' | 'Dropshot' | 'Clear' | 'Netting' | 'Drive'
  | 'Servis' | 'Lob' | 'Chop' | 'Push'
export type Grip = 'Forehand' | 'Backhand'
export type Condition = 'Stabil' | 'Tertekan'
export type Result = 'Hit' | 'Miss' | 'Error' | 'Winner'

export interface ShotRecord {
  id: string
  x: number
  y: number
  opponentShot: ShotType | null
  shotType: ShotType
  grip: Grip
  condition: Condition
  result: Result
  rallyNumber: number
  rallyElapsedSec: number
  timestamp: string
}

export interface PendingShot {
  x: number
  y: number
  anchorX: number
  anchorY: number
}

export type FlowStep = 1 | 2 | 3 | 4

export const SHOT_TYPES: ShotType[] = [
  'Smash', 'Dropshot', 'Clear',
  'Netting', 'Drive', 'Lob',
  'Servis', 'Chop', 'Push',
]

export function getMarkerColor(result: Result): string {
  if (result === 'Winner') return '#22c55e'
  if (result === 'Error' || result === 'Miss') return '#ef4444'
  return '#94a3b8'
}
