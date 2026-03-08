import { useState } from 'react'

import DistressCard from '../components/DistressCard.jsx'
import MaintenanceSuggestion from '../components/MaintenanceSuggestion.jsx'
import PHIIndicator from '../components/PHIIndicator.jsx'
import { detectDistress } from '../services/api.js'

export default function UploadRoadImage() {
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [err, setErr] = useState('')

  async function run() {
    if (!file) return
    setErr('')
    setLoading(true)
    try {
      const data = await detectDistress(file)
      setResult(data)
    } catch (e) {
      setErr(e.message || 'Failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid gap-4">
      <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-glass backdrop-blur-glass">
        <div className="text-lg font-semibold">Image Upload</div>
        <div className="mt-2 text-sm text-white/70">Upload a road image to run AI analysis.</div>

        <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center">
          <input
            type="file"
            accept="image/*"
            onChange={e => setFile(e.target.files?.[0] ?? null)}
            className="block w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm"
          />
          <button
            disabled={!file || loading}
            onClick={run}
            className="rounded-xl bg-sky-500/20 px-4 py-2 text-sm font-medium text-sky-200 ring-1 ring-sky-500/30 transition hover:bg-sky-500/25 disabled:opacity-50"
          >
            {loading ? 'Processing…' : 'Run Detection'}
          </button>
        </div>

        {err ? <div className="mt-3 text-sm text-rose-200">{err}</div> : null}
      </div>

      {result?.phi ? <PHIIndicator phi={result.phi} /> : null}

      {result?.maintenance?.length ? (
        <div className="grid gap-3 md:grid-cols-2">
          {result.maintenance.map((m, idx) => (
            <MaintenanceSuggestion key={idx} rec={m} />
          ))}
        </div>
      ) : null}

      {result?.detections?.length ? (
        <div className="grid gap-3 md:grid-cols-3">
          {result.detections.map((d, idx) => (
            <DistressCard key={idx} d={d} />
          ))}
        </div>
      ) : (
        <div className="text-sm text-white/60">No detections yet. Upload an image to begin.</div>
      )}

      {result?.segmentation ? (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-glass backdrop-blur-glass">
          <div className="text-lg font-semibold">Crack Segmentation Metrics</div>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="rounded-xl bg-black/20 p-3">
              <div className="text-xs text-white/60">Crack density</div>
              <div className="text-2xl font-semibold">{(result.segmentation.crack_density * 100).toFixed(2)}%</div>
            </div>
            <div className="rounded-xl bg-black/20 p-3">
              <div className="text-xs text-white/60">Crack width</div>
              <div className="text-2xl font-semibold">{result.segmentation.crack_width_mm.toFixed(2)}mm</div>
            </div>
            <div className="rounded-xl bg-black/20 p-3">
              <div className="text-xs text-white/60">Affected area</div>
              <div className="text-2xl font-semibold">{result.segmentation.affected_area_pct.toFixed(2)}%</div>
            </div>
          </div>
        </div>
      ) : null}

      {result?.severity ? (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-glass backdrop-blur-glass">
          <div className="text-lg font-semibold">Severity</div>
          <div className="mt-2 text-sm text-white/70">Score: {result.severity.severity_score.toFixed(3)}</div>
          <div className="text-sm text-white/70">Level: {result.severity.severity_level}</div>
        </div>
      ) : null}
    </div>
  )
}
