import { FAMILY_NOTIFICATIONS, POLICE_NOTIFICATIONS } from '../data/mockData'
import { API_BASE, demoLatency, request } from './http'

/** Notification service. Live mode: GET /api/notifications/?audience=family */

export async function listNotifications(role = 'family') {
  if (API_BASE) return request(`/api/notifications/?audience=${role}`)
  await demoLatency(160, 340)
  return role === 'police' ? POLICE_NOTIFICATIONS : FAMILY_NOTIFICATIONS
}

export async function markNotificationsRead({ ids }) {
  if (API_BASE) return request('/api/notifications/read/', { method: 'POST', body: { ids } })
  await demoLatency(180, 320)
  return { ids, read: true }
}

/**
 * Real-time channel placeholder.
 *
 * The production build connects to the Django Channels/WebSocket endpoint
 * (or Socket.IO gateway) after authentication. In this demo build no socket
 * is opened; the UI clearly labels detection data as demo.
 */
export function connectRealtime({ onEvent } = {}) {
  if (!API_BASE) return { close() {}, simulated: true }
  const base = API_BASE.replace(/^http/, 'ws')
  const socket = new WebSocket(`${base}/ws/notifications/`)
  socket.onmessage = (event) => {
    try {
      onEvent?.(JSON.parse(event.data))
    } catch {
      /* ignore malformed frames */
    }
  }
  return socket
}
