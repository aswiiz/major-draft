/**
 * API transport layer.
 *
 * All network access goes through this module so the UI never talks to a
 * URL directly. Point VITE_API_URL at the Django backend to switch the
 * whole app from demo data to live endpoints without touching pages.
 *
 *   VITE_API_URL=https://api.example.gov  →  fetch(`${API_BASE}/api/...`)
 *
 * Authentication is intentionally cookie-based (HttpOnly session cookie
 * issued by the backend). The frontend never stores tokens, passwords or
 * camera credentials in localStorage.
 */

export const API_BASE = import.meta.env.VITE_API_URL?.replace(/\/$/, '') || null
export const IS_DEMO = !API_BASE

export class ApiError extends Error {
  constructor(message, status = 0, details = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/** Simulated latency for demo data so loading skeletons are exercised. */
export async function demoLatency(min = 260, max = 620) {
  await delay(min + Math.random() * (max - min))
}

export async function request(path, { method = 'GET', body, signal, headers } = {}) {
  if (!API_BASE) {
    throw new ApiError('No API base URL configured.', 0)
  }
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    credentials: 'include',
    signal,
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  })

  if (!response.ok) {
    let details = null
    try {
      details = await response.json()
    } catch {
      /* non-JSON error body */
    }
    throw new ApiError(details?.detail || `Request failed (${response.status})`, response.status, details)
  }
  if (response.status === 204) return null
  return response.json()
}

/** Wrap a mock operation: adds latency in demo mode only. */
export async function mock(factory) {
  await demoLatency()
  return factory()
}
