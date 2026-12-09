import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import * as authService from '../services/authService'
import { useToast } from './toast'

/**
 * Demo session handling.
 *
 * The session descriptor lives in sessionStorage (cleared when the tab
 * closes) and contains only a display profile and an expiry timestamp — no
 * password, token or biometric data. Production auth relies on an HttpOnly
 * session cookie issued by Django; this client-side object then only holds
 * the profile returned by GET /api/auth/me/.
 */
const SESSION_KEY = 'st.demo.session'
const SESSION_MINUTES = 45

const AuthContext = createContext(null)

function readSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed?.expiresAt || parsed.expiresAt < Date.now()) {
      sessionStorage.removeItem(SESSION_KEY)
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession)
  const [pending, setPending] = useState(false)
  const toast = useToast()
  const logoutReason = useRef(null)

  const logout = useCallback(
    async (reason) => {
      await authService.logout()
      sessionStorage.removeItem(SESSION_KEY)
      setSession(null)
      if (reason === 'expired') toast.warning('Session expired', 'You were signed out after 45 minutes of inactivity.')
      else if (reason === 'logout') toast.success('Signed out', 'Your session has ended securely.')
    },
    [toast],
  )

  /* Session expiry watchdog — the UI never keeps a stale authenticated view. */
  useEffect(() => {
    if (!session) return undefined
    const check = () => {
      if (session.expiresAt <= Date.now()) {
        logoutReason.current = 'expired'
        logout('expired')
      }
    }
    const timer = setInterval(check, 15000)
    return () => clearInterval(timer)
  }, [session, logout])

  const login = useCallback(
    async ({ role, email, password, remember }) => {
      setPending(true)
      try {
        const result = await authService.login({ role, email, password, remember })
        const next = {
          profile: result.profile,
          issuedAt: Date.now(),
          expiresAt: Date.now() + (remember ? 8 * 60 : SESSION_MINUTES) * 60 * 1000,
        }
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(next))
        setSession(next)
        toast.success(`Welcome back, ${result.profile.name.split(' ')[0]}`, 'Signed in with role-based permissions.')
        return result.profile
      } finally {
        setPending(false)
      }
    },
    [toast],
  )

  const value = useMemo(
    () => ({
      profile: session?.profile ?? null,
      expiresAt: session?.expiresAt ?? null,
      role: session?.profile?.role ?? null,
      pending,
      login,
      logout,
    }),
    [session, pending, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}

export const portalHome = (role) =>
  role === 'police' ? '/police/dashboard' : role === 'admin' ? '/admin/dashboard' : '/family/dashboard'

export const loginPath = (role) => `/login/${role || 'family'}`

/** Route guard: verifies the session and the expected role. */
export function RequireRole({ role, children }) {
  const { profile } = useAuth()
  const location = useLocation()
  if (!profile) {
    return <Navigate to={loginPath(role)} state={{ from: location.pathname }} replace />
  }
  if (profile.role !== role) {
    return <Navigate to={portalHome(profile.role)} replace />
  }
  return children
}
