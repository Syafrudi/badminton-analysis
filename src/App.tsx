import { useCallback, useMemo, useRef, useState } from 'react'
import { BadmintonCourt, getPopupPlacement } from './components/BadmintonCourt'
import type { CourtTapEvent } from './components/BadmintonCourt'
import { PlayerSetup } from './components/PlayerSetup'
import { SessionResults } from './components/SessionResults'
import { ShotLog } from './components/ShotLog'
import { StepPanel } from './components/StepPanel'
import type {
  Condition,
  FlowStep,
  Grip,
  PendingShot,
  PlayerProfile,
  Result,
  ShotRecord,
  ShotType,
} from './types'
import { analyzeSession } from './utils/analysis'
import { exportToCsv } from './utils/csvExport'
import { computeRallyMeta } from './utils/rally'

interface DraftShot extends PendingShot {
  opponentShot?: ShotType | null
  shotType?: ShotType
  grip?: Grip
  condition?: Condition
}

type SessionPhase = 'recording' | 'results'

function App() {
  const [player, setPlayer] = useState<PlayerProfile | null>(null)
  const [shots, setShots] = useState<ShotRecord[]>([])
  const [draft, setDraft] = useState<DraftShot | null>(null)
  const [step, setStep] = useState<FlowStep | null>(null)
  const [phase, setPhase] = useState<SessionPhase>('recording')
  const [lastOpponentShot, setLastOpponentShot] = useState<ShotType | null>(null)
  const savingRef = useRef(false)

  const isInFlow = step !== null && draft !== null
  const analysis = useMemo(() => analyzeSession(shots), [shots])

  const handleCourtTap = useCallback((event: CourtTapEvent) => {
    setDraft({
      x: event.x,
      y: event.y,
      anchorX: event.anchorX,
      anchorY: event.anchorY,
    })
    setStep(1)
  }, [])

  const resetFlow = useCallback(() => {
    setDraft(null)
    setStep(null)
  }, [])

  const handleSelectOpponentShot = useCallback((opponentShot: ShotType | null) => {
    if (opponentShot) setLastOpponentShot(opponentShot)
    setDraft((prev) => (prev ? { ...prev, opponentShot } : null))
    setStep(2)
  }, [])

  const handleSelectShotType = useCallback((shotType: ShotType) => {
    setDraft((prev) => (prev ? { ...prev, shotType } : null))
    setStep(3)
  }, [])

  const handleSelectGripCondition = useCallback((grip: Grip, condition: Condition) => {
    setDraft((prev) => (prev ? { ...prev, grip, condition } : null))
    setStep(4)
  }, [])

  const handleSelectResult = useCallback((result: Result) => {
    if (savingRef.current) return
    if (!draft?.shotType || !draft.grip || !draft.condition) return

    savingRef.current = true
    const now = Date.now()
    const { rallyNumber, rallyElapsedSec } = computeRallyMeta(shots, now)

    const record: ShotRecord = {
      id: crypto.randomUUID(),
      x: draft.x,
      y: draft.y,
      opponentShot: draft.opponentShot ?? null,
      shotType: draft.shotType,
      grip: draft.grip,
      condition: draft.condition,
      result,
      rallyNumber,
      rallyElapsedSec,
      timestamp: new Date(now).toISOString(),
    }

    setShots((s) => [...s, record])
    setDraft(null)
    setStep(null)
    savingRef.current = false
  }, [draft, shots])

  const handleUndo = () => {
    setShots((s) => s.slice(0, -1))
    resetFlow()
  }

  const handleChangePlayer = () => {
    setPlayer(null)
    setShots([])
    setDraft(null)
    setStep(null)
    setPhase('recording')
    setLastOpponentShot(null)
  }

  const handleFinish = () => {
    resetFlow()
    setPhase('results')
  }

  const handleNewSession = () => {
    setShots([])
    setPhase('recording')
    setLastOpponentShot(null)
  }

  if (!player) {
    return <PlayerSetup onStart={setPlayer} />
  }

  if (phase === 'results') {
    return (
      <SessionResults
        player={player}
        analysis={analysis}
        onBack={() => setPhase('recording')}
        onNewSession={handleNewSession}
        onExport={() => exportToCsv(shots, player)}
      />
    )
  }

  const winnerCount = shots.filter((s) => s.result === 'Winner').length
  const errorCount = shots.filter((s) => s.result === 'Error' || s.result === 'Miss').length

  return (
    <div className="min-h-dvh bg-surface">
      <header className="border-b border-border bg-surface-elevated/50 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-3xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-9 h-9 shrink-0 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
                <span className="text-lg">🏸</span>
              </div>
              <div className="min-w-0">
                <h1 className="text-base font-bold text-white truncate">{player.name}</h1>
                <span className="text-[10px] text-emerald-400">{player.level}</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <div className="flex gap-2 text-center mr-1">
                <div><p className="text-sm font-bold text-emerald-400">{winnerCount}</p><p className="text-[8px] text-slate-500">WIN</p></div>
                <div><p className="text-sm font-bold text-red-400">{errorCount}</p><p className="text-[8px] text-slate-500">ERR</p></div>
                <div><p className="text-sm font-bold text-slate-300">{shots.length}</p><p className="text-[8px] text-slate-500">TOT</p></div>
              </div>
              {shots.length > 0 && (
                <>
                  <button type="button" onClick={handleUndo} className="text-[10px] text-slate-500 px-2 py-1 rounded border border-border hover:border-slate-600">
                    Undo
                  </button>
                  <button type="button" onClick={handleFinish} className="text-[10px] font-semibold text-white bg-emerald-500 px-2.5 py-1 rounded-lg">
                    Selesai
                  </button>
                </>
              )}
              <button type="button" onClick={handleChangePlayer} className="text-[10px] text-slate-500 px-2 py-1 rounded border border-border">
                Ganti
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-4 space-y-4">
        <BadmintonCourt
          shots={shots}
          pendingShot={isInFlow ? draft : null}
          onCourtTap={handleCourtTap}
          overlay={
            isInFlow && step && draft ? (
              <StepPanel
                step={step}
                lastOpponentShot={lastOpponentShot}
                onSelectOpponentShot={handleSelectOpponentShot}
                onSelectShotType={handleSelectShotType}
                onSelectGripCondition={handleSelectGripCondition}
                onSelectResult={handleSelectResult}
                onCancel={resetFlow}
                style={getPopupPlacement(draft.anchorX, draft.anchorY)}
              />
            ) : null
          }
        />

        <p className="text-center text-[10px] text-slate-600">
          Ketuk lapangan saat pemain memukul · Catat pukulan lawan di langkah 1
        </p>

        <ShotLog shots={shots} onExport={() => exportToCsv(shots, player)} onClear={() => setShots([])} />
      </main>
    </div>
  )
}

export default App
