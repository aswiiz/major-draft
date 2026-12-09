import { DEMO_ACCOUNTS } from '../data/mockData'
import { API_BASE, ApiError, demoLatency, request } from './http'

/**
 * Authentication service.
 *
 * Demo mode: validates against the clearly-labelled demo accounts and
 * returns a short-lived session descriptor held in sessionStorage.
 * Live mode: POST /api/auth/login, backend sets an HttpOnly session cookie
 * and returns the profile; nothing sensitive is persisted client-side.
 */

export async function login({ role, email, password, remember = false }) {
  if (API_BASE) {
    return request('/api/auth/login/', {
      method: 'POST',
      body: { role, email, password, remember },
    })
  }

  await demoLatency(500, 900)
  const account = DEMO_ACCOUNTS.find(
    (candidate) => candidate.role === role && candidate.email.toLowerCase() === email.trim().toLowerCase(),
  )
  if (!account || account.password !== password) {
    throw new ApiError('Email or password is incorrect for this portal.', 401)
  }
  const { password: _omit, ...profile } = account
  return {
    profile,
    // Demo-only placeholder for the server-issued session. Never a real token.
    session: {
      sessionId: `demo-${Math.random().toString(36).slice(2, 10)}`,
      issuedAt: Date.now(),
      expiresAt: Date.now() + 45 * 60 * 1000,
    },
  }
}

export async function logout() {
  if (API_BASE) {
    try {
      await request('/api/auth/logout/', { method: 'POST' })
    } catch {
      /* clearing local session is enough */
    }
  }
  return true
}

export async function registerFamily(payload) {
  if (API_BASE) {
    return request('/api/auth/register/', { method: 'POST', body: payload })
  }
  await demoLatency(600, 900)
  return { pendingVerification: true, phone: payload.phone, email: payload.email }
}

export async function requestPasswordReset({ email }) {
  if (API_BASE) {
    return request('/api/auth/password-reset/', { method: 'POST', body: { email } })
  }
  await demoLatency(500, 800)
  return { sent: true, email }
}

export async function verifyOtp({ code }) {
  if (API_BASE) {
    return request('/api/auth/verify-otp/', { method: 'POST', body: { code } })
  }
  await demoLatency(400, 700)
  if (code !== '123456') {
    throw new ApiError('That verification code is not valid. Use 123456 in this demo.', 400)
  }
  return { verified: true }
}

export async function changePassword({ currentPassword, newPassword }) {
  if (API_BASE) {
    return request('/api/auth/password/', { method: 'POST', body: { currentPassword, newPassword } })
  }
  await demoLatency(500, 800)
  if (currentPassword.length < 8) throw new ApiError('Current password is incorrect.', 400)
  return { updated: true }
}
