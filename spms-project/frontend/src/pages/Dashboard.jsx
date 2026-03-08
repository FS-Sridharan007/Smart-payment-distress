import { useEffect, useMemo, useState } from 'react'

import DistressCard from '../components/DistressCard.jsx'
import PHIIndicator from '../components/PHIIndicator.jsx'
import {
  detectDistress,
  monitorStreamUrl,
  monitoringLatest,
  monitoringStatus,
  startVideoMonitoring,
  startWebcamMonitoring,
  stopMonitoring
} from '../services/api.js'

export default function Dashboard() {
  const sample = {
    phi: { phi: 86.2, band: 'Good' },
    stats: {
      potholes: 3,
      cracks: 12,
      critical: 1
    }
  }

  const [mode, setMode] = useState('dataset')
  const [running, setRunning] = useState(false)
  const [streamSrc, setStreamSrc] = useState('')
  const [latest, setLatest] = useState(null)
  const [error, setError] = useState('')

  const [datasetLoading, setDatasetLoading] = useState(false)
  const [datasetStage, setDatasetStage] = useState('')

  const [datasetFile, setDatasetFile] = useState(null)
  const [videoFile, setVideoFile] = useState(null)

  const [trafficVolume, setTrafficVolume] = useState(1000)
  const [rainfall, setRainfall] = useState(100)
  const [temperature, setTemperature] = useState(30)
  const [roadAge, setRoadAge] = useState(8)

  const ctx = useMemo(
    () => ({
      traffic_volume: Number(trafficVolume),
      rainfall: Number(rainfall),
      temperature: Number(temperature),
      road_age: Number(roadAge)
    }),
    [trafficVolume, rainfall, temperature, roadAge]
  )

  const phi = useMemo(() => latest?.phi ?? sample.phi, [latest, sample.phi])
  const stats = useMemo(() => latest?.detections ? {
    potholes: latest.detections.filter(d => d.distress_type === 'pothole').length,
    cracks: latest.detections.filter(d => d.distress_type.includes('crack')).length,
    critical: latest.detections.filter(d => d.confidence > 0.8).length
  } : sample.stats, [latest, sample.stats])

  const severityScore = latest?.severity?.severity_score ?? null
  const deteriorationRisk = latest?.deterioration?.deterioration_risk ?? null
  const remainingServiceLife = latest?.deterioration?.remaining_service_life_years ?? null
  const cnnSeverity = latest?.cnn?.cnn_severity_score ?? null
  const cnnDensity = latest?.cnn?.crack_density ?? null

  useEffect(() => {
    let alive = true

    async function init() {
      try {
        const st = await monitoringStatus()
        if (!alive) return
        setRunning(Boolean(st.running))
        if (st.running) setStreamSrc(monitorStreamUrl())
      } catch {
      }
    }

    init()
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    if (!running) return
    let alive = true
    const t = setInterval(async () => {
      try {
        const data = await monitoringLatest()
        if (!alive) return
        setLatest(data)
      } catch {
      }
    }, 900)

    return () => {
      alive = false
      clearInterval(t)
    }
  }, [running])

  const detections = useMemo(() => latest?.detections ?? [], [latest])

  async function onStart() {
    setError('')
    try {
      if (videoFile) {
        await startVideoMonitoring(videoFile, ctx)
      } else {
        await startWebcamMonitoring(ctx)
      }
      setRunning(true)
      setStreamSrc(monitorStreamUrl())
    } catch (e) {
      setError(e.message || 'Failed to start monitoring')
    }
  }

  async function onStop() {
    setError('')
    try {
      await stopMonitoring()
      setRunning(false)
      setStreamSrc('')
    } catch (e) {
      setError(e.message || 'Failed to stop monitoring')
    }
  }

  async function onDatasetTest() {
    if (!datasetFile) return
    setError('')
    setDatasetLoading(true)
    setDatasetStage('Analyzing image…')
    const startedAt = Date.now()
    try {
      await new Promise(resolve => setTimeout(resolve, 1200))

      setDatasetStage('Running detection + severity…')
      const data = await detectDistress(datasetFile, ctx)

      setDatasetStage('Computing PHI + recommendations…')
      await new Promise(resolve => setTimeout(resolve, 1200))

      const minMs = 3500
      const elapsed = Date.now() - startedAt
      const remaining = Math.max(0, minMs - elapsed)
      if (remaining) await new Promise(resolve => setTimeout(resolve, remaining))

      setLatest(data)
    } catch (e) {
      setError(e.message || 'Dataset test failed')
    } finally {
      setDatasetLoading(false)
      setDatasetStage('')
    }
  }

  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <PHIIndicator phi={phi} />

        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-glass backdrop-blur-glass">
          <div className="text-sm text-white/60">Detections</div>
          <div className="mt-2 text-3xl font-semibold">{stats.potholes + stats.cracks}</div>
          <div className="mt-2 text-sm text-white/70">Potholes: {stats.potholes}</div>
          <div className="text-sm text-white/70">Cracks: {stats.cracks}</div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-glass backdrop-blur-glass">
          <div className="text-sm text-white/60">Critical Segments</div>
          <div className="mt-2 text-3xl font-semibold">{stats.critical}</div>
          <div className="mt-2 text-sm text-white/70">Focus: high priority repairs</div>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-glass backdrop-blur-glass">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="text-lg font-semibold">Live Monitoring</div>
            <div className="mt-1 text-sm text-white/70">
              Real-time computer vision monitoring (OpenCV → YOLOv8 → annotated stream).
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={mode}
              onChange={e => setMode(e.target.value)}
              className="rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm"
            >
              <option value="dataset">Dataset image testing</option>
              <option value="live">Live webcam monitoring</option>
            </select>

            {mode === 'live' ? (
              <button
                onClick={running ? onStop : onStart}
                className={
                  'rounded-xl px-4 py-2 text-sm font-medium ring-1 transition ' +
                  (running
                    ? 'bg-rose-500/20 text-rose-200 ring-rose-500/30 hover:bg-rose-500/25'
                    : 'bg-sky-500/20 text-sky-200 ring-sky-500/30 hover:bg-sky-500/25')
                }
              >
                {running ? 'Stop monitoring' : 'Start monitoring'}
              </button>
            ) : (
              <button
                onClick={onDatasetTest}
                disabled={!datasetFile || datasetLoading}
                className="rounded-xl bg-emerald-500/20 px-4 py-2 text-sm font-medium text-emerald-200 ring-1 ring-emerald-500/30 transition hover:bg-emerald-500/25 disabled:opacity-50"
              >
                {datasetLoading ? 'Analyzing…' : 'Run dataset test'}
              </button>
            )}
          </div>
        </div>

        {mode === 'dataset' ? (
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <input
              type="file"
              accept="image/*"
              onChange={e => setDatasetFile(e.target.files?.[0] ?? null)}
              className="block w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm"
            />
            <div className="text-sm text-white/60">
              Uses the same pipeline as Upload: detect + segmentation + severity + PHI.
            </div>
          </div>
        ) : (
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <input
              type="file"
              accept="video/*"
              onChange={e => setVideoFile(e.target.files?.[0] ?? null)}
              className="block w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm"
            />
            <div className="text-sm text-white/60">
              Optional: select a video file to monitor. If empty, webcam will be used.
            </div>
          </div>
        )}

        <div className="mt-4 rounded-2xl border border-white/10 bg-black/20 p-4">
          <div className="text-sm text-white/70">Deterioration context (XGBoost inputs)</div>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-4">
            <input
              value={trafficVolume}
              onChange={e => setTrafficVolume(e.target.value)}
              placeholder="Traffic volume"
              className="block w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm"
            />
            <input
              value={rainfall}
              onChange={e => setRainfall(e.target.value)}
              placeholder="Rainfall"
              className="block w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm"
            />
            <input
              value={temperature}
              onChange={e => setTemperature(e.target.value)}
              placeholder="Temperature"
              className="block w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm"
            />
            <input
              value={roadAge}
              onChange={e => setRoadAge(e.target.value)}
              placeholder="Road age"
              className="block w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm"
            />
          </div>
          <div className="mt-2 text-xs text-white/50">
            Used for deterioration risk + remaining service life in the hybrid pipeline.
          </div>
        </div>

        {error ? <div className="mt-3 text-sm text-rose-200">{error}</div> : null}

        <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-black/20">
              {mode === 'live' && running && streamSrc ? (
  <img src={streamSrc} alt="Live monitor" className="block h-[360px] w-full object-cover" />
) : mode === 'dataset' && datasetFile ? (
  <img src={URL.createObjectURL(datasetFile)} alt="Dataset image" className="block h-[360px] w-full object-cover" />
) : (
  <div className="flex h-[360px] items-center justify-center text-sm text-white/60">
    {mode === 'live' ? 'Monitoring is stopped.' : 'Dataset mode: select an image to preview.'}
  </div>
)}

              {mode === 'dataset' && datasetLoading ? (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 text-sm text-white/80">
                  {datasetStage || 'Analyzing…'}
                </div>
              ) : null}
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-glass backdrop-blur-glass">
              <div className="text-sm text-white/60">Hybrid AI results</div>
              <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="rounded-xl bg-black/20 p-3">
                  <div className="text-xs text-white/60">Severity score</div>
                  <div className="text-2xl font-semibold">{severityScore == null ? '—' : severityScore.toFixed(3)}</div>
                </div>
                <div className="rounded-xl bg-black/20 p-3">
                  <div className="text-xs text-white/60">CNN severity</div>
                  <div className="text-2xl font-semibold">{cnnSeverity == null ? '—' : cnnSeverity.toFixed(3)}</div>
                  <div className="mt-1 text-xs text-white/60">Crack density: {cnnDensity == null ? '—' : (cnnDensity * 100).toFixed(2) + '%'}</div>
                </div>
                <div className="rounded-xl bg-black/20 p-3">
                  <div className="text-xs text-white/60">Deterioration risk</div>
                  <div className="text-2xl font-semibold">{deteriorationRisk == null ? '—' : deteriorationRisk.toFixed(1)}</div>
                  <div className="mt-1 text-xs text-white/60">0–100</div>
                </div>
                <div className="rounded-xl bg-black/20 p-3">
                  <div className="text-xs text-white/60">Remaining service life</div>
                  <div className="text-2xl font-semibold">{remainingServiceLife == null ? '—' : remainingServiceLife.toFixed(1)}</div>
                  <div className="mt-1 text-xs text-white/60">years</div>
                </div>
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {detections.slice(0, 6).map((d, idx) => (
                  <DistressCard key={idx} d={d} />
                ))}
                {!detections.length ? <div className="text-sm text-white/60">No detections yet.</div> : null}
              </div>
            </div>
          </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-glass backdrop-blur-glass">
        <div className="text-lg font-semibold">Overview</div>
        <div className="mt-2 text-sm text-white/70">
          Upload a road image to run distress detection, crack segmentation, severity estimation, PHI scoring,
          and maintenance recommendations.
        </div>
      </div>
    </div>
  )
}
