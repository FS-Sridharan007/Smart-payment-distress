export const API_BASE = import.meta.env.VITE_API_BASE ?? 'http://127.0.0.1:8000/api'

export async function detectDistress(file, ctx) {
  const form = new FormData()
  form.append('file', file)

  if (ctx) {
    form.append('traffic_volume', String(ctx.traffic_volume ?? 1000))
    form.append('rainfall', String(ctx.rainfall ?? 100))
    form.append('temperature', String(ctx.temperature ?? 30))
    form.append('road_age', String(ctx.road_age ?? 8))
  }

  const res = await fetch(`${API_BASE}/detect`, {
    method: 'POST',
    body: form
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || 'Detection failed')
  }

  return res.json()
}

export async function predictRisk(payload) {
  const res = await fetch(`${API_BASE}/predict-risk`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || 'Risk prediction failed')
  }
  return res.json()
}

export async function createCitizenReport(payload) {
  const res = await fetch(`${API_BASE}/citizen-reports`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || 'Create report failed')
  }
  return res.json()
}

export async function listCitizenReports(limit = 50) {
  const res = await fetch(`${API_BASE}/citizen-reports?limit=${limit}`)
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || 'List reports failed')
  }
  return res.json()
}

export async function startWebcamMonitoring(ctx) {
  const params = new URLSearchParams({ mode: 'webcam' })
  if (ctx) {
    params.set('traffic_volume', String(ctx.traffic_volume ?? 1000))
    params.set('rainfall', String(ctx.rainfall ?? 100))
    params.set('temperature', String(ctx.temperature ?? 30))
    params.set('road_age', String(ctx.road_age ?? 8))
  }

  const res = await fetch(`${API_BASE}/monitor/start?${params.toString()}`, {
    method: 'POST'
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || 'Start monitoring failed')
  }
  return res.json()
}

export async function startVideoMonitoring(file, ctx) {
  const form = new FormData()
  form.append('file', file)

  const params = new URLSearchParams()
  if (ctx) {
    params.set('traffic_volume', String(ctx.traffic_volume ?? 1000))
    params.set('rainfall', String(ctx.rainfall ?? 100))
    params.set('temperature', String(ctx.temperature ?? 30))
    params.set('road_age', String(ctx.road_age ?? 8))
  }

  const qs = params.toString()
  const res = await fetch(`${API_BASE}/monitor/start-video${qs ? `?${qs}` : ''}`, {
    method: 'POST',
    body: form
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || 'Start video monitoring failed')
  }
  return res.json()
}

export async function stopMonitoring() {
  const res = await fetch(`${API_BASE}/monitor/stop`, {
    method: 'POST'
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || 'Stop monitoring failed')
  }
  return res.json()
}

export async function monitoringStatus() {
  const res = await fetch(`${API_BASE}/monitor/status`)
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || 'Status failed')
  }
  return res.json()
}

export async function monitoringLatest() {
  const res = await fetch(`${API_BASE}/monitor/latest`)
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || 'Latest failed')
  }
  return res.json()
}

export function monitorStreamUrl() {
  return `${API_BASE}/monitor/stream?ts=${Date.now()}`
}
