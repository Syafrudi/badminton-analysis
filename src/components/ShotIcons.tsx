import type { FC } from 'react'
import type { ShotType } from '../types'

interface IconProps {
  className?: string
}

export function SmashIcon({ className = 'w-8 h-8' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none">
      <path d="M16 4 L16 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M16 18 L10 26" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M16 18 L22 26" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

export function DropshotIcon({ className = 'w-8 h-8' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none">
      <path d="M8 8 Q20 8 22 18 Q24 26 16 26" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <path d="M13 24 L16 27 L19 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function ClearIcon({ className = 'w-8 h-8' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none">
      <path d="M16 26 Q10 18 8 10 Q16 6 24 10 Q22 18 16 26" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <path d="M13 8 L16 4 L19 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function NettingIcon({ className = 'w-8 h-8' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none">
      <line x1="4" y1="16" x2="28" y2="16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="8" y1="12" x2="8" y2="20" stroke="currentColor" strokeWidth="1.5" />
      <line x1="16" y1="12" x2="16" y2="20" stroke="currentColor" strokeWidth="1.5" />
      <line x1="24" y1="12" x2="24" y2="20" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

export function DriveIcon({ className = 'w-8 h-8' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none">
      <path d="M6 16 L22 16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M18 12 L26 16 L18 20" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function ServisIcon({ className = 'w-8 h-8' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none">
      <circle cx="16" cy="24" r="3" stroke="currentColor" strokeWidth="2" />
      <path d="M16 21 L16 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M12 10 L20 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M10 6 L22 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
    </svg>
  )
}

export function LobIcon({ className = 'w-8 h-8' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none">
      <path d="M6 24 Q16 4 26 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <path d="M13 8 L16 4 L19 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function ChopIcon({ className = 'w-8 h-8' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none">
      <path d="M8 10 L24 22" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M20 18 L24 22 L20 26" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 14 L12 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
    </svg>
  )
}

export function PushIcon({ className = 'w-8 h-8' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none">
      <path d="M10 20 L22 20" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M18 17 L24 20 L18 23" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 16 L10 24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
    </svg>
  )
}

export const SHOT_TYPE_ICONS: Record<ShotType, FC<IconProps>> = {
  Smash: SmashIcon,
  Dropshot: DropshotIcon,
  Clear: ClearIcon,
  Netting: NettingIcon,
  Drive: DriveIcon,
  Servis: ServisIcon,
  Lob: LobIcon,
  Chop: ChopIcon,
  Push: PushIcon,
}
