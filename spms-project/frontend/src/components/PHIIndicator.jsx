export default function PHIIndicator({ phi }) {
  const v = phi?.phi ?? 0
  const band = phi?.band ?? 'Critical'

  const color = band === 'Good' ? 'bg-emerald-500/20 text-emerald-200 border-emerald-500/30'
    : band === 'Moderate' ? 'bg-yellow-500/20 text-yellow-200 border-yellow-500/30'
    : 'bg-rose-500/20 text-rose-200 border-rose-500/30'

  return (
    <div className={`rounded-2xl border p-4 shadow-glass backdrop-blur-glass ${color}`}>
      <div className="text-sm opacity-80">Pavement Health Index (PHI)</div>
      <div className="mt-1 flex items-end justify-between">
        <div className="text-3xl font-semibold">{v.toFixed(1)}</div>
        <div className="text-sm">{band}</div>
      </div>
      <div className="mt-3 h-2 w-full rounded-full bg-black/20">
        <div className="h-2 rounded-full bg-white/60" style={{ width: `${Math.max(0, Math.min(100, v))}%` }} />
      </div>
    </div>
  )
}
