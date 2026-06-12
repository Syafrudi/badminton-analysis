import { useState } from 'react'
import type { PlayerLevel, PlayerProfile } from '../types'
import { LEVEL_DESC, PLAYER_LEVEL_GROUPS } from '../types'

interface PlayerSetupProps {
  onStart: (profile: PlayerProfile) => void
}

export function PlayerSetup({ onStart }: PlayerSetupProps) {
  const [name, setName] = useState('')
  const [level, setLevel] = useState<PlayerLevel | null>(null)
  const [error, setError] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setError('Masukkan nama pemain terlebih dahulu.')
      return
    }
    if (!level) {
      setError('Pilih level pemain.')
      return
    }
    onStart({ name: trimmed, level })
  }

  return (
    <div className="min-h-dvh bg-surface flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mb-4">
            <span className="text-3xl">🏸</span>
          </div>
          <h1 className="text-2xl font-bold text-white">Shot Tracker</h1>
          <p className="text-sm text-slate-500 mt-1">Analisis Pukulan Bulu Tangkis</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-surface-elevated/90 backdrop-blur-md border border-border rounded-2xl p-6 shadow-xl"
        >
          <h2 className="text-lg font-semibold text-white mb-1">Data Pemain</h2>
          <p className="text-xs text-slate-500 mb-5">Isi sebelum mulai mencatat pukulan</p>

          <label className="block mb-5">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Nama Pemain</span>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                setError('')
              }}
              placeholder="Contoh: Andi Santoso"
              maxLength={50}
              className="mt-2 w-full px-4 py-3 rounded-xl bg-slate-900/60 border border-border
                text-white placeholder:text-slate-600 outline-none
                focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 transition-colors"
              autoFocus
            />
          </label>

          <fieldset className="mb-6">
            <legend className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">
              Level Pemain
            </legend>
            <p className="text-[10px] text-slate-600 mb-3">A1 (Pro) → E (Newbie)</p>
            <div className="space-y-3">
              {PLAYER_LEVEL_GROUPS.map((group) => (
                <div key={group.tier}>
                  <p className="text-[10px] text-slate-500 mb-1.5">
                    <span className="font-semibold text-slate-400">{group.tier}</span> — {group.label}
                  </p>
                  <div className={`grid gap-1.5 ${group.levels.length === 1 ? 'grid-cols-1' : 'grid-cols-3'}`}>
                    {group.levels.map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => {
                          setLevel(lvl)
                          setError('')
                        }}
                        className={`text-center px-2 py-2.5 rounded-xl border transition-all duration-200 ${
                          level === lvl
                            ? 'border-emerald-500 bg-emerald-500/15 shadow-sm shadow-emerald-500/10'
                            : 'border-border bg-slate-900/40 hover:border-slate-600'
                        }`}
                      >
                        <span className={`block text-sm font-bold ${level === lvl ? 'text-emerald-400' : 'text-slate-200'}`}>
                          {lvl}
                        </span>
                        <span className="block text-[9px] text-slate-500 mt-0.5 leading-tight">{LEVEL_DESC[lvl]}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </fieldset>

          {error && <p className="text-sm text-red-400 mb-4">{error}</p>}

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl font-semibold text-sm
              bg-emerald-500 text-white hover:bg-emerald-400
              active:scale-[0.98] transition-all duration-200
              disabled:opacity-40 disabled:cursor-not-allowed"
            disabled={!name.trim() || !level}
          >
            Mulai Sesi
          </button>
        </form>
      </div>
    </div>
  )
}
