export default function MaintenanceSuggestion({ rec }) {
  const badge = rec.priority === 'HIGH'
    ? 'bg-rose-500/20 text-rose-200 border-rose-500/30'
    : rec.priority === 'MEDIUM'
      ? 'bg-yellow-500/20 text-yellow-200 border-yellow-500/30'
      : 'bg-emerald-500/20 text-emerald-200 border-emerald-500/30'

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-glass backdrop-blur-glass">
      <div className="flex items-center justify-between">
        <div className="text-lg font-semibold">{rec.repair_type}</div>
        <div className={`rounded-full border px-2 py-1 text-xs ${badge}`}>{rec.priority}</div>
      </div>
      <div className="mt-2 text-sm text-white/70">{rec.rationale}</div>
      <div className="mt-3 text-sm text-white/60">Estimated cost: ${rec.estimated_cost.toFixed(2)}</div>
    </div>
  )
}
