import {
  AUDIT_LOGS,
  CAMERA_PERFORMANCE,
  CAMERAS,
  CASES_BY_MONTH,
  DETECTION_PERFORMANCE,
  OFFICERS,
  RESCUE_OPS,
  STATIONS,
  SYSTEM_SERVICES,
  SYSTEM_SETTINGS,
  USERS,
} from '../data/mockData'
import { API_BASE, demoLatency, request } from './http'

/** Administration service: users, officers, stations, cameras, AI config, audit. */

const read = async (fallback) => {
  if (API_BASE) return request('/api/admin/overview/')
  await demoLatency(220, 460)
  return fallback
}

export const listUsers = () => read(USERS)
export const listOfficerDirectory = () => read(OFFICERS)
export const listStationDirectory = () => read(STATIONS)
export const listCameras = () => read(CAMERAS)
export const listAuditLogs = () => read(AUDIT_LOGS)
export const listServices = () => read(SYSTEM_SERVICES)
export const listRescueOps = () => read(RESCUE_OPS)
export const getSettings = () => read(SYSTEM_SETTINGS)

export async function saveSettings(payload) {
  if (API_BASE) return request('/api/admin/settings/', { method: 'PUT', body: payload })
  await demoLatency(500, 900)
  return { ...payload, savedAt: new Date().toISOString() }
}

export async function updateUserStatus({ userId, status }) {
  if (API_BASE) return request(`/api/admin/users/${userId}/status/`, { method: 'POST', body: { status } })
  await demoLatency(400, 700)
  return { userId, status }
}

export async function updateCamera({ cameraId, changes }) {
  if (API_BASE) return request(`/api/admin/cameras/${cameraId}/`, { method: 'PATCH', body: changes })
  await demoLatency(500, 800)
  return { cameraId, ...changes }
}

export async function registerCamera(payload) {
  if (API_BASE) return request('/api/admin/cameras/', { method: 'POST', body: payload })
  await demoLatency(600, 900)
  return { id: `CAM-${Math.floor(100 + Math.random() * 800)}`, ...payload, status: 'provisioning' }
}

export async function updateAiConfig(payload) {
  if (API_BASE) return request('/api/admin/ai-config/', { method: 'PUT', body: payload })
  await demoLatency(600, 900)
  return { ...payload, savedAt: new Date().toISOString() }
}

export async function listAnalytics() {
  if (API_BASE) return request('/api/admin/analytics/')
  await demoLatency(280, 520)
  return {
    casesByMonth: CASES_BY_MONTH,
    detectionPerformance: DETECTION_PERFORMANCE,
    cameraPerformance: CAMERA_PERFORMANCE,
  }
}
