import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useIsMobile } from '../hooks/useIsMobile'
import type { Condition, FlowStep, Grip, Result, ShotType } from '../types'
import { SHOT_TYPES } from '../types'
import { SHOT_TYPE_ICONS } from './ShotIcons'

interface StepPanelProps {
  step: FlowStep
  lastOpponentShot: ShotType | null
  onSelectOpponentShot: (type: ShotType | null) => void
  onSelectShotType: (type: ShotType) => void
  onSelectGripCondition: (grip: Grip, condition: Condition) => void
  onSelectResult: (result: Result) => void
  onCancel: () => void
  style?: React.CSSProperties
}

const STEP_LABELS: Record<FlowStep, string> = {
  1: 'Pukulan Lawan',
  2: 'Balasan Pemain',
  3: 'Sisi & Kondisi',
  4: 'Hasil',
}

const GRIP_CONDITION: { grip: Grip; condition: Condition; label: string; icon: string }[] = [
  { grip: 'Forehand', condition: 'Stabil', label: 'FH Stabil', icon: '🏸' },
  { grip: 'Forehand', condition: 'Tertekan', label: 'FH Tertekan', icon: '🏸⚡' },
  { grip: 'Backhand', condition: 'Stabil', label: 'BH Stabil', icon: '↩️' },
  { grip: 'Backhand', condition: 'Tertekan', label: 'BH Tertekan', icon: '↩️⚡' },
]

const RESULTS: { value: Result; color: string }[] = [
  { value: 'Hit', color: 'hover:border-slate-400 hover:bg-slate-700/50' },
  { value: 'Miss', color: 'hover:border-red-500 hover:bg-red-500/10' },
  { value: 'Error', color: 'hover:border-red-500 hover:bg-red-500/10' },
  { value: 'Winner', color: 'hover:border-emerald-500 hover:bg-emerald-500/10' },
]

function TapBtn({
  children,
  onClick,
  className = '',
}: {
  children: React.ReactNode
  onClick: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      onPointerDown={(e) => {
        e.stopPropagation()
        e.preventDefault()
        onClick()
      }}
      className={`flex flex-col items-center justify-center gap-0.5 rounded-lg border border-border
        bg-slate-900/80 active:scale-95 transition-all p-2 min-h-[52px] ${className}`}
    >
      {children}
    </button>
  )
}

export function StepPanel({
  step,
  lastOpponentShot,
  onSelectOpponentShot,
  onSelectShotType,
  onSelectGripCondition,
  onSelectResult,
  onCancel,
  style,
}: StepPanelProps) {
  const isMobile = useIsMobile()

  useEffect(() => {
    if (!isMobile) return
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [isMobile])

  const panelContent = (
    <div
      className="w-full max-w-sm animate-fade-in-up
        bg-surface-elevated/95 backdrop-blur-md border border-emerald-500/30 rounded-2xl p-3
        shadow-2xl shadow-black/50"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between mb-2">
        <p className="text-[10px] text-slate-500 uppercase tracking-wider">{step}/4 · {STEP_LABELS[step]}</p>
        <button
          type="button"
          onPointerDown={(e) => { e.stopPropagation(); onCancel() }}
          className="text-slate-500 text-xs px-2 py-0.5 rounded hover:bg-slate-800"
        >
          Batal
        </button>
      </div>

      <div className="flex gap-0.5 mb-2">
        {([1, 2, 3, 4] as FlowStep[]).map((s) => (
          <div key={s} className={`h-0.5 flex-1 rounded-full ${s <= step ? 'bg-emerald-500' : 'bg-slate-700'}`} />
        ))}
      </div>

      {step === 1 && (
        <>
          <p className="text-[10px] text-slate-500 mb-1.5">Pukulan lawan sebelum pemain memukul?</p>
          <div className="grid grid-cols-3 gap-1 max-h-[40dvh] overflow-y-auto">
            {SHOT_TYPES.map((type) => {
              const Icon = SHOT_TYPE_ICONS[type]
              return (
                <TapBtn key={type} onClick={() => onSelectOpponentShot(type)} className="hover:border-orange-500/50 hover:bg-orange-500/10">
                  <Icon className="w-5 h-5 text-orange-400" />
                  <span className="text-[9px] text-slate-300">{type}</span>
                </TapBtn>
              )
            })}
          </div>
          <div className="flex gap-1 mt-1.5">
            <TapBtn onClick={() => onSelectOpponentShot(null)} className="flex-1 hover:border-slate-500 min-h-[40px]">
              <span className="text-[10px] text-slate-500">— Lewati</span>
            </TapBtn>
            {lastOpponentShot && (
              <button
                type="button"
                onPointerDown={(e) => { e.stopPropagation(); onSelectOpponentShot(lastOpponentShot) }}
                className="flex-1 text-[10px] text-orange-400 py-2 rounded-lg border border-orange-500/30 hover:bg-orange-500/10"
              >
                ↺ {lastOpponentShot}
              </button>
            )}
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <p className="text-[10px] text-slate-500 mb-1.5">Balasan pemain?</p>
          <div className="grid grid-cols-3 gap-1 max-h-[40dvh] overflow-y-auto">
            {SHOT_TYPES.map((type) => {
              const Icon = SHOT_TYPE_ICONS[type]
              return (
                <TapBtn key={type} onClick={() => onSelectShotType(type)} className="hover:border-emerald-500/50 hover:bg-emerald-500/10">
                  <Icon className="w-5 h-5 text-emerald-400" />
                  <span className="text-[9px] text-slate-300">{type}</span>
                </TapBtn>
              )
            })}
          </div>
        </>
      )}

      {step === 3 && (
        <>
          <p className="text-[10px] text-slate-500 mb-1.5">Sisi & kondisi tubuh (1 tap)</p>
          <div className="grid grid-cols-2 gap-1">
            {GRIP_CONDITION.map(({ grip, condition, label, icon }) => (
              <TapBtn
                key={label}
                onClick={() => onSelectGripCondition(grip, condition)}
                className="hover:border-sky-500/50 hover:bg-sky-500/10"
              >
                <span className="text-base">{icon}</span>
                <span className="text-[10px] font-medium text-slate-200">{label}</span>
              </TapBtn>
            ))}
          </div>
        </>
      )}

      {step === 4 && (
        <>
          <p className="text-[10px] text-slate-500 mb-1.5">Hasil pukulan?</p>
          <div className="grid grid-cols-2 gap-1">
            {RESULTS.map(({ value, color }) => (
              <TapBtn key={value} onClick={() => onSelectResult(value)} className={color}>
                <span className={`w-2 h-2 rounded-full ${value === 'Winner' ? 'bg-emerald-500' : value === 'Hit' ? 'bg-slate-400' : 'bg-red-500'}`} />
                <span className="text-xs font-semibold text-slate-200">{value}</span>
              </TapBtn>
            ))}
          </div>
        </>
      )}
    </div>
  )

  if (isMobile) {
    return createPortal(
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
        onPointerDown={onCancel}
      >
        {panelContent}
      </div>,
      document.body,
    )
  }

  return (
    <div
      className="absolute z-30 w-[min(320px,calc(100vw-24px))]"
      style={style}
    >
      {panelContent}
    </div>
  )
}
