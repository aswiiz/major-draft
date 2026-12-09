import { CAMERAS, DETECTIONS, PERSONS, CASES } from '../data/mockData'
import { API_BASE, ApiError, demoLatency, request } from './http'

/** Detection & camera service. */

const decorate = (detection) => ({
  ...detection,
  person: PERSONS.find((p) => p.id === detection.personId),
  camera: CAMERAS.find((c) => c.id === detection.cameraId),
  caseRef: CASES.find((c) => c.id === detection.caseId),
})

export async function listDetections({ status } = {}) {
  if (API_BASE) {
    const params = status ? `?status=${status}` : ''
    return request(`/api/detections/${params}`)
  }
  await demoLatency()
  const rows = DETECTIONS.map(decorate)
  return status ? rows.filter((d) => d.status === status) : rows
}

export async function getDetection(id) {
  if (API_BASE) return request(`/api/detections/${id}/`)
  await demoLatency(200, 420)
  const row = DETECTIONS.find((d) => d.id === id)
  if (!row) throw new ApiError('Detection not found.', 404)
  return decorate(row)
}

/**
 * Human verification of a candidate match. Every AI detection stays a
 * "possible match" until an officer records a decision and a note.
 */
export async function verifyDetection({ id, decision, note }) {
  if (API_BASE) {
    return request(`/api/detections/${id}/verify/`, { method: 'POST', body: { decision, note } })
  }
  await demoLatency(500, 900)
  if (!note || note.trim().length < 15) {
    throw new ApiError('A verification note of at least 15 characters is required.', 400)
  }
  return { id, decision, note, reviewedAt: new Date().toISOString() }
}

export async function listCameras({ type, status } = {}) {
  if (API_BASE) {
    const params = new URLSearchParams()
    if (type) params.set('type', type)
    if (status) params.set('status', status)
    return request(`/api/cameras/?${params.toString()}`)
  }
  await demoLatency()
  let rows = CAMERAS
  if (type && type !== 'all') rows = rows.filter((c) => c.type === type)
  if (status && status !== 'all') rows = rows.filter((c) => c.status === status)
  return rows
}

export async function getCamera(id) {
  if (API_BASE) return request(`/api/cameras/${id}/`)
  await demoLatency(220, 420)
  const row = CAMERAS.find((c) => c.id === id)
  if (!row) throw new ApiError('Camera not found.', 404)
  return row
}

/** Stream URLs are requested per-view and never exposed in the UI. */
export async function requestCameraStream(id) {
  if (API_BASE) {
    return request(`/api/cameras/${id}/stream/`, { method: 'POST' })
  }
  await demoLatency(300, 500)
  return { mode: 'simulated', reason: 'Demo build — no live video is transmitted.' }
}
