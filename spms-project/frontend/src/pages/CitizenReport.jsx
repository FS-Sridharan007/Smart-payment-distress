import { useEffect, useState } from 'react'

import { createCitizenReport, listCitizenReports } from '../services/api.js'

function toBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const s = String(reader.result || '')
      const parts = s.split(',')
      resolve(parts.length > 1 ? parts[1] : s)
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export default function CitizenReport() {
  const [file, setFile] = useState(null)
  const [lat, setLat] = useState(28.6139)
  const [lon, setLon] = useState(77.209)
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(false)
  const [reports, setReports] = useState([])
  const [err, setErr] = useState('')

  async function refresh() {
    const r = await listCitizenReports(30)
    setReports(r)
  }

  useEffect(() => {
    refresh().catch(() => {})
  }, [])

  async function submit() {
    if (!file) return
    setErr('')
    setLoading(true)
    try {
      const image_base64 = await toBase64(file)
      await createCitizenReport({ image_base64, lat: Number(lat), lon: Number(lon), comment })
      setFile(null)
      setComment('')
      await refresh()
    } catch (e) {
      setErr(e.message || 'Failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid gap-4">
      <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-glass backdrop-blur-glass">
        <div className="text-lg font-semibold">Citizen Reporting</div>
        <div className="mt-1 text-sm text-white/70">Submit a report with GPS and photo. Backend will auto-verify distress.</div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <input
            type="file"
            accept="image/*"
            onChange={e => setFile(e.target.files?.[0] ?? null)}
            className="block w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm"
          />
          <input
            value={comment}
            onChange={e => setComment(e.target.value)}
            placeholder="Comment"
            className="block w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm"
          />
          <input
            value={lat}
            onChange={e => setLat(e.target.value)}
            placeholder="Latitude"
            className="block w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm"
          />
          <input
            value={lon}
            onChange={e => setLon(e.target.value)}
            placeholder="Longitude"
            className="block w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm"
          />
        </div>

        <div className="mt-4 flex items-center gap-3">
          <button
            disabled={!file || loading}
            onClick={submit}
            className="rounded-xl bg-emerald-500/20 px-4 py-2 text-sm font-medium text-emerald-200 ring-1 ring-emerald-500/30 transition hover:bg-emerald-500/25 disabled:opacity-50"
          >
            {loading ? 'Submitting…' : 'Submit Report'}
          </button>
          <button
            onClick={() => refresh()}
            className="rounded-xl bg-white/10 px-4 py-2 text-sm transition hover:bg-white/15"
          >
            Refresh
          </button>
        </div>

        {err ? <div className="mt-3 text-sm text-rose-200">{err}</div> : null}
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-glass backdrop-blur-glass">
        <div className="text-lg font-semibold">Recent Reports</div>
        <div className="mt-3 grid gap-3">
          {reports.map(r => (
            <div key={r._id} className="rounded-xl bg-black/20 p-3">
              <div className="text-sm text-white/80">{r.comment || '—'}</div>
              <div className="mt-1 text-xs text-white/60">{r.lat}, {r.lon}</div>
              {r.verification?.phi ? (
                <div className="mt-2 text-xs text-white/70">PHI: <b>{r.verification.phi.phi.toFixed(1)}</b> ({r.verification.phi.band})</div>
              ) : null}
            </div>
          ))}
          {!reports.length ? <div className="text-sm text-white/60">No reports yet.</div> : null}
        </div>
      </div>
    </div>
  )
}
