import { useRef } from 'react'
import {
  COURT,
  SVG_HEIGHT,
  SVG_WIDTH,
  centerX,
  courtBottom,
  courtTop,
  doublesLeft,
  doublesLongServiceY,
  doublesRight,
  pctToSvg,
  shortServiceY,
  singlesLeft,
  singlesRight,
  svgToPct,
} from '../courtLayout'
import type { PendingShot, ShotRecord } from '../types'
import { getMarkerColor } from '../types'

export interface CourtTapEvent {
  x: number
  y: number
  anchorX: number
  anchorY: number
}

interface BadmintonCourtProps {
  shots: ShotRecord[]
  pendingShot: PendingShot | null
  onCourtTap: (event: CourtTapEvent) => void
  overlay?: React.ReactNode
}

const LINE = '#f1f5f9'
const COURT_GREEN = '#1f7a4d'
const BORDER_GREY = '#64748b'
const NET_RED = '#ef4444'

const playLeft = doublesLeft
const playRight = doublesRight
const playTop = courtTop
const playBottom = courtBottom

export function BadmintonCourt({ shots, pendingShot, onCourtTap, overlay }: BadmintonCourtProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const lastTapRef = useRef(0)

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    const now = Date.now()
    if (now - lastTapRef.current < 300) return
    lastTapRef.current = now

    const container = containerRef.current
    if (!container) return

    const svg = e.currentTarget
    const svgRect = svg.getBoundingClientRect()
    const containerRect = container.getBoundingClientRect()

    const svgX = ((e.clientX - svgRect.left) / svgRect.width) * SVG_WIDTH
    const svgY = ((e.clientY - svgRect.top) / svgRect.height) * SVG_HEIGHT

    if (svgX < playLeft || svgX > playRight || svgY < playTop || svgY > playBottom) return

    const { x, y } = svgToPct(svgX, svgY)
    const anchorX = ((e.clientX - containerRect.left) / containerRect.width) * 100
    const anchorY = ((e.clientY - containerRect.top) / containerRect.height) * 100

    onCourtTap({ x, y, anchorX, anchorY })
  }

  return (
    <div ref={containerRef} className="relative w-full max-w-md mx-auto">
      <svg
        viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
        className="w-full aspect-[662/734] rounded-xl shadow-2xl shadow-black/30 cursor-crosshair touch-none"
        onPointerDown={handlePointerDown}
        role="img"
        aria-label="Lapangan bulu tangkis setengah court"
      >
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Latar & border abu-abu seperti referensi */}
        <rect x="0" y="0" width={SVG_WIDTH} height={SVG_HEIGHT} rx="8" fill="#0f1419" />
        <rect
          x={COURT.padding.left}
          y={COURT.padding.top}
          width={COURT.border * 2 + COURT.doublesWidth}
          height={COURT.border * 2 + COURT.halfDepth}
          fill={BORDER_GREY}
          rx="4"
        />

        {/* Permukaan lapangan hijau */}
        <rect
          x={playLeft}
          y={playTop}
          width={COURT.doublesWidth}
          height={COURT.halfDepth}
          fill={COURT_GREEN}
        />

        {/* ── Garis horizontal ── */}

        {/* Net (merah) */}
        <line x1={playLeft} y1={playTop} x2={playRight} y2={playTop} stroke={NET_RED} strokeWidth="4" />

        {/* Short service line */}
        <line
          x1={singlesLeft}
          y1={shortServiceY}
          x2={singlesRight}
          y2={shortServiceY}
          stroke={LINE}
          strokeWidth="2"
        />

        {/* Long service line (doubles) */}
        <line
          x1={playLeft}
          y1={doublesLongServiceY}
          x2={playRight}
          y2={doublesLongServiceY}
          stroke={LINE}
          strokeWidth="2"
        />

        {/* Back boundary */}
        <line
          x1={playLeft}
          y1={playBottom}
          x2={playRight}
          y2={playBottom}
          stroke={LINE}
          strokeWidth="2.5"
        />

        {/* ── Garis vertikal ── */}

        {/* Doubles sidelines — penuh */}
        <line x1={playLeft} y1={playTop} x2={playLeft} y2={playBottom} stroke={LINE} strokeWidth="2" />
        <line x1={playRight} y1={playTop} x2={playRight} y2={playBottom} stroke={LINE} strokeWidth="2" />

        {/* Singles sidelines — penuh */}
        <line x1={singlesLeft} y1={playTop} x2={singlesLeft} y2={playBottom} stroke={LINE} strokeWidth="2" />
        <line x1={singlesRight} y1={playTop} x2={singlesRight} y2={playBottom} stroke={LINE} strokeWidth="2" />

        {/* Center line — hanya dari short service ke back (area depan net tanpa garis vertikal tengah) */}
        <line
          x1={centerX}
          y1={shortServiceY}
          x2={centerX}
          y2={playBottom}
          stroke={LINE}
          strokeWidth="2"
        />

        {/* Label net */}
        <text x={centerX} y={playTop - 6} textAnchor="middle" fill={NET_RED} fontSize="10" fontWeight="700">
          NET
        </text>

        {shots.map((shot) => {
          const { x: cx, y: cy } = pctToSvg(shot.x, shot.y)
          const color = getMarkerColor(shot.result)
          return (
            <g key={shot.id}>
              <circle cx={cx} cy={cy} r="10" fill={color} opacity="0.25" />
              <circle cx={cx} cy={cy} r="5" fill={color} stroke="#0f1419" strokeWidth="1.5" filter="url(#glow)" />
            </g>
          )
        })}

        {pendingShot && (() => {
          const { x: cx, y: cy } = pctToSvg(pendingShot.x, pendingShot.y)
          return (
            <g>
              <circle cx={cx} cy={cy} r="14" fill="#38bdf8" opacity="0.2" className="animate-pulse-ring" />
              <circle cx={cx} cy={cy} r="7" fill="#38bdf8" stroke="#0f1419" strokeWidth="2" />
            </g>
          )
        })()}
      </svg>

      {overlay}

      <p className="text-center text-xs text-slate-500 mt-3">
        Ketuk lapangan untuk catat pukulan · Ketuk lokasi lain untuk pindah / batalkan
      </p>
    </div>
  )
}

export function getPopupPlacement(anchorX: number, anchorY: number): React.CSSProperties {
  const placeBelow = anchorY < 38
  let xOffset = '-50%'
  if (anchorX > 72) xOffset = '-88%'
  else if (anchorX < 28) xOffset = '-12%'

  return {
    left: `${anchorX}%`,
    top: `${anchorY}%`,
    transform: placeBelow
      ? `translate(${xOffset}, 20px)`
      : `translate(${xOffset}, calc(-100% - 20px))`,
  }
}
