import { useMemo, useState } from 'react'

import MapView from '../components/MapView.jsx'
import { predictRisk } from '../services/api.js'

export default function RiskMap() {
  const [loading, setLoading] = useState(false)
  const [risk, setRisk] = useState(null)

  const points = useMemo(() => {
    const base = [
      { id: 'a', lat: 28.6139, lon: 77.209, phi: 82.4, risk: 22.1 },
      { id: 'b', lat: 28.6239, lon: 77.219, phi: 63.2, risk: 55.2 },
      { id: 'c', lat: 28.6039, lon: 77.229, phi: 38.5, risk: 88.1 }
    ]

    return base.map(p => ({
      ...p,
      color: p.risk < 35 ? 'green' : p.risk < 70 ? 'yellow' : 'red'
    }))
  }, [])

  async function simulatePredict() {
    setLoading(true)
    try {
      const res = await predictRisk({
        traffic_volume: 1200,
        rainfall: 110,
        temperature: 34,
        road_age: 9,
        current_distress_score: 62
      })
      setRisk(res.future_failure_risk)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid gap-4">
      <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-glass backdrop-blur-glass">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-lg font-semibold">Risk Heatmap</div>
            <div className="mt-1 text-sm text-white/70">Green → good, Yellow → moderate, Red → high risk.</div>
          </div>
          <button
            onClick={simulatePredict}
            disabled={loading}
            className="rounded-xl bg-purple-500/20 px-4 py-2 text-sm font-medium text-purple-200 ring-1 ring-purple-500/30 transition hover:bg-purple-500/25 disabled:opacity-50"
          >
            {loading ? 'Predicting…' : 'Run sample prediction'}
          </button>
        </div>
        {risk != null ? (
          <div className="mt-3 text-sm text-white/70">Predicted future failure risk: <b>{risk.toFixed(1)}</b> / 100</div>
        ) : null}
      </div>

      <MapView points={points} />
    </div>
  )
}
