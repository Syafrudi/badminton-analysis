import type { PlayerProfile } from '../types'
import type { SessionAnalysis } from '../utils/analysis'

interface SessionResultsProps {
  player: PlayerProfile
  analysis: SessionAnalysis
  onBack: () => void
  onNewSession: () => void
  onExport: () => void
}

function ProgressBar({ value, color }: { value: number; color: string }) {
  return (
    <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
      <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${value}%` }} />
    </div>
  )
}

function StatCard({
  label,
  value,
  sub,
  color,
}: {
  label: string
  value: string
  sub?: string
  color: string
}) {
  return (
    <div className="bg-slate-900/50 border border-border rounded-xl p-4 text-center">
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      <p className="text-xs text-slate-400 mt-1">{label}</p>
      {sub && <p className="text-[10px] text-slate-600 mt-0.5">{sub}</p>}
    </div>
  )
}

function CompareRow({
  leftLabel,
  leftPct,
  leftRate,
  rightLabel,
  rightPct,
  rightRate,
}: {
  leftLabel: string
  leftPct: number
  leftRate: number
  rightLabel: string
  rightPct: number
  rightRate: number
}) {
  return (
    <div className="space-y-3">
      <div>
        <div className="flex justify-between text-xs mb-1">
          <span className="text-slate-300">{leftLabel}</span>
          <span className="text-slate-500">{leftPct}% pukulan · {leftRate}% sukses</span>
        </div>
        <ProgressBar value={leftPct} color="bg-sky-500" />
      </div>
      <div>
        <div className="flex justify-between text-xs mb-1">
          <span className="text-slate-300">{rightLabel}</span>
          <span className="text-slate-500">{rightPct}% pukulan · {rightRate}% sukses</span>
        </div>
        <ProgressBar value={rightPct} color="bg-violet-500" />
      </div>
    </div>
  )
}

const PRIORITY_STYLE = {
  high: 'border-red-500/40 bg-red-500/5',
  medium: 'border-amber-500/40 bg-amber-500/5',
  low: 'border-slate-600 bg-slate-800/30',
}

const PRIORITY_LABEL = {
  high: 'Prioritas Tinggi',
  medium: 'Perhatian',
  low: 'Info',
}

export function SessionResults({ player, analysis, onBack, onNewSession, onExport }: SessionResultsProps) {
  const {
    overall, results, grip, condition, shotTypes, recommendations,
    comboFindings, rallyBuckets, responsePatterns, errorTertekanShare,
  } = analysis

  return (
    <div className="min-h-dvh bg-surface">
      <header className="border-b border-border bg-surface-elevated/50 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <p className="text-xs text-emerald-400 font-medium uppercase tracking-wider">Laporan Evaluasi</p>
          <h1 className="text-xl font-bold text-white mt-0.5">{player.name}</h1>
          <p className="text-xs text-slate-500">
            {player.level} · {analysis.totalShots} pukulan · {analysis.totalRallies} reli · ~{analysis.sessionMinutes} menit
          </p>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        {/* Ringkasan */}
        <section>
          <h2 className="text-sm font-semibold text-white mb-3">Ringkasan Hasil</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatCard label="Tingkat Sukses" value={`${overall.successRate}%`} color="text-emerald-400" />
            <StatCard label="Winner" value={`${results.Winner.pct}%`} sub={`${results.Winner.count}x`} color="text-emerald-400" />
            <StatCard label="Hit" value={`${results.Hit.pct}%`} sub={`${results.Hit.count}x`} color="text-slate-300" />
            <StatCard label="Error/Miss" value={`${results.Miss.pct + results.Error.pct}%`} sub={`${results.Miss.count + results.Error.count}x`} color="text-red-400" />
          </div>
        </section>

        {/* A. Sisi Pukulan */}
        <section className="bg-surface-elevated/80 border border-border rounded-2xl p-5">
          <h2 className="text-sm font-semibold text-white mb-1">A. Sisi Pukulan</h2>
          <p className="text-xs text-slate-500 mb-4">Forehand vs Backhand — efisiensi dan akurasi</p>
          <CompareRow
            leftLabel="Forehand"
            leftPct={grip.Forehand.pct}
            leftRate={grip.Forehand.successRate}
            rightLabel="Backhand"
            rightPct={grip.Backhand.pct}
            rightRate={grip.Backhand.successRate}
          />
          <div className="grid grid-cols-2 gap-3 mt-4 text-center text-xs">
            <div className="bg-slate-900/40 rounded-lg p-3">
              <p className="text-red-400 font-semibold">{grip.Forehand.errorRate}%</p>
              <p className="text-slate-500">Error rate Forehand</p>
            </div>
            <div className="bg-slate-900/40 rounded-lg p-3">
              <p className="text-red-400 font-semibold">{grip.Backhand.errorRate}%</p>
              <p className="text-slate-500">Error rate Backhand</p>
            </div>
          </div>
        </section>

        {/* B. Kondisi Tubuh */}
        <section className="bg-surface-elevated/80 border border-border rounded-2xl p-5">
          <h2 className="text-sm font-semibold text-white mb-1">B. Kondisi Tubuh / Keseimbangan</h2>
          <p className="text-xs text-slate-500 mb-4">Stabil vs Tertekan — korelasi dengan error</p>
          <CompareRow
            leftLabel="Stabil"
            leftPct={condition.Stabil.pct}
            leftRate={condition.Stabil.successRate}
            rightLabel="Tertekan"
            rightPct={condition.Tertekan.pct}
            rightRate={condition.Tertekan.successRate}
          />
          <div className="mt-4 p-3 bg-slate-900/40 rounded-lg">
            <p className="text-xs text-slate-400">
              <span className="text-amber-400 font-semibold">{errorTertekanShare}%</span> dari seluruh error terjadi saat kondisi{' '}
              <span className="text-white">Tertekan</span>
              {errorTertekanShare >= 60 && ' — indikasi masalah footwork/keseimbangan'}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 mt-3 text-center text-xs">
            <div className="bg-slate-900/40 rounded-lg p-3">
              <p className="text-red-400 font-semibold">{condition.Stabil.errorRate}%</p>
              <p className="text-slate-500">Error saat Stabil</p>
            </div>
            <div className="bg-slate-900/40 rounded-lg p-3">
              <p className="text-red-400 font-semibold">{condition.Tertekan.errorRate}%</p>
              <p className="text-slate-500">Error saat Tertekan</p>
            </div>
          </div>
        </section>

        {/* Distribusi jenis pukulan */}
        <section className="bg-surface-elevated/80 border border-border rounded-2xl p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Distribusi Jenis Pukulan</h2>
          <div className="space-y-3">
            {(Object.entries(shotTypes) as [string, typeof shotTypes['Smash']][]).map(([type, stat]) =>
              stat.count > 0 ? (
                <div key={type}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-300">{type}</span>
                    <span className="text-slate-500">
                      {stat.count}x · {stat.successRate}% sukses · {stat.errorRate}% error
                    </span>
                  </div>
                  <ProgressBar value={stat.pct} color="bg-emerald-600" />
                </div>
              ) : null,
            )}
          </div>
        </section>

        {/* Pola lawan → balasan */}
        {responsePatterns.length > 0 && (
          <section className="bg-surface-elevated/80 border border-border rounded-2xl p-5">
            <h2 className="text-sm font-semibold text-white mb-1">Pola Lawan → Balasan Pemain</h2>
            <p className="text-xs text-slate-500 mb-4">Efektivitas respon terhadap pukulan lawan</p>
            <div className="space-y-2">
              {responsePatterns.map((p) => (
                <div key={p.label} className="flex items-center justify-between text-xs bg-slate-900/40 rounded-lg px-3 py-2.5">
                  <span className="text-orange-300/90 font-medium">{p.label}</span>
                  <span className="text-slate-500">
                    {p.total}x · {p.successRate}% sukses · <span className={p.errorRate >= 40 ? 'text-red-400' : ''}>{p.errorRate}% error</span>
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Temuan kombinasi */}
        {comboFindings.length > 0 && (
          <section className="bg-surface-elevated/80 border border-border rounded-2xl p-5">
            <h2 className="text-sm font-semibold text-white mb-4">Temuan Data Spesifik</h2>
            <div className="space-y-3">
              {comboFindings.map((c) => (
                <div key={c.label} className="bg-slate-900/40 rounded-xl p-4 text-sm">
                  <p className="font-medium text-white">{c.label}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {c.total}x — {c.hit} hit baik, {c.miss} tanggung, {c.error} error, {c.winner} winner
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* C. Reli panjang */}
        {analysis.totalShots >= 3 && (
          <section className="bg-surface-elevated/80 border border-border rounded-2xl p-5">
            <h2 className="text-sm font-semibold text-white mb-1">C. Error berdasarkan Durasi Reli</h2>
            <p className="text-xs text-slate-500 mb-4">Otomatis: detik sejak pukulan pertama pemain dalam reli yang sama (reli baru jika jeda &gt;30 detik)</p>
            <div className="space-y-2">
              {rallyBuckets.map((b) => (
                <div key={b.label} className="flex items-center justify-between text-xs bg-slate-900/40 rounded-lg px-3 py-2">
                  <span className="text-slate-300">{b.label}</span>
                  <span className="text-slate-500">
                    {b.shots} pukulan · {b.errors} error ({b.errorRate}%)
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Rekomendasi latihan */}
        <section>
          <h2 className="text-sm font-semibold text-white mb-3">Rekomendasi Program Latihan</h2>
          <div className="space-y-3">
            {recommendations.map((rec, i) => (
              <div key={i} className={`border rounded-xl p-4 ${PRIORITY_STYLE[rec.priority]}`}>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  {PRIORITY_LABEL[rec.priority]}
                </span>
                <p className="text-sm text-slate-200 mt-2">
                  <span className="text-slate-500">Temuan: </span>
                  {rec.finding}
                </p>
                <p className="text-sm text-emerald-300/90 mt-2">
                  <span className="text-emerald-500/70">Latihan: </span>
                  {rec.recommendation}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Aksi */}
        <div className="flex flex-col sm:flex-row gap-3 pb-8">
          <button
            type="button"
            onClick={onExport}
            className="flex-1 py-3 rounded-xl text-sm font-semibold text-emerald-400
              border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 transition-colors"
          >
            Export CSV
          </button>
          <button
            type="button"
            onClick={onBack}
            className="flex-1 py-3 rounded-xl text-sm font-semibold text-slate-300
              border border-border hover:border-slate-600 transition-colors"
          >
            Kembali ke Pencatatan
          </button>
          <button
            type="button"
            onClick={onNewSession}
            className="flex-1 py-3 rounded-xl text-sm font-semibold text-white
              bg-emerald-500 hover:bg-emerald-400 transition-colors"
          >
            Sesi Baru
          </button>
        </div>
      </main>
    </div>
  )
}
