import type { ShotRecord } from '../types'
import { getMarkerColor } from '../types'

interface ShotLogProps {
  shots: ShotRecord[]
  onExport: () => void
  onClear: () => void
}

export function ShotLog({ shots, onExport, onClear }: ShotLogProps) {
  return (
    <div className="bg-surface-elevated/90 backdrop-blur-md border border-border rounded-2xl overflow-hidden shadow-xl">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div>
          <h3 className="text-base font-semibold text-white">Log Pukulan</h3>
          <p className="text-xs text-slate-500">{shots.length} catatan</p>
        </div>
        <div className="flex gap-2">
          {shots.length > 0 && (
            <button type="button" onClick={onClear} className="px-2 py-1.5 text-xs text-slate-400 border border-border rounded-lg hover:text-red-400">
              Hapus
            </button>
          )}
          <button type="button" onClick={onExport} disabled={shots.length === 0} className="px-3 py-1.5 text-xs font-semibold text-emerald-400 border border-emerald-500/30 rounded-lg disabled:opacity-40">
            CSV
          </button>
        </div>
      </div>

      {shots.length === 0 ? (
        <div className="px-4 py-10 text-center text-slate-500 text-sm">
          Ketuk lapangan saat pemain memukul, lalu isi pukulan lawan dan balasan.
        </div>
      ) : (
        <div className="overflow-x-auto max-h-[280px] overflow-y-auto">
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-surface-elevated z-10">
              <tr className="text-left text-[10px] text-slate-500 uppercase">
                <th className="px-3 py-2">#</th>
                <th className="px-3 py-2">Reli</th>
                <th className="px-3 py-2">Lawan→</th>
                <th className="px-3 py-2">Balasan</th>
                <th className="px-3 py-2">Sisi</th>
                <th className="px-3 py-2">Kond</th>
                <th className="px-3 py-2">Hasil</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {[...shots].reverse().map((shot, i) => (
                <tr key={shot.id} className="hover:bg-slate-800/40">
                  <td className="px-3 py-2 text-slate-400">{shots.length - i}</td>
                  <td className="px-3 py-2 text-slate-400 whitespace-nowrap">
                    #{shot.rallyNumber} {shot.rallyElapsedSec}s
                  </td>
                  <td className="px-3 py-2 text-orange-300/80">{shot.opponentShot ?? '—'}</td>
                  <td className="px-3 py-2 text-slate-300">{shot.shotType}</td>
                  <td className="px-3 py-2 text-slate-400">{shot.grip === 'Forehand' ? 'FH' : 'BH'}</td>
                  <td className="px-3 py-2 text-slate-400">{shot.condition === 'Stabil' ? 'Stb' : 'Tkt'}</td>
                  <td className="px-3 py-2">
                    <span className="font-medium" style={{ color: getMarkerColor(shot.result) }}>{shot.result}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
