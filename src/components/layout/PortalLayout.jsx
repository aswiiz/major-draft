import { useEffect, useMemo, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Bell, ChevronRight, LogOut, Menu, Search, ShieldCheck, X } from 'lucide-react'
import { NAVIGATION, PORTALS, findNavItem } from '../../config/navigation'
import { useAuth } from '../../lib/auth'
import { useToast } from '../../lib/toast'
import { cx } from '../../lib/utils'
import { listNotifications, markNotificationsRead } from '../../services/notificationService'
import { useAsyncData } from '../../hooks'
import NotificationPanel from '../shared/NotificationPanel'
import Avatar from '../shared/Avatar'
import { Drawer } from '../ui/Modal'

/** Shell for the Family, Police and Administrator portals. */
export default function PortalLayout({ role }) {
  const portal = PORTALS[role]
  const groups = NAVIGATION[role]
  const { profile, logout } = useAuth()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const toast = useToast()

  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [query, setQuery] = useState('')

  const { data } = useAsyncData(() => listNotifications(role === 'family' ? 'family' : 'police'), [role])
  const [notifications, setNotifications] = useState([])

  useEffect(() => {
    if (data) setNotifications(data)
  }, [data])

  useEffect(() => {
    setSidebarOpen(false)
  }, [pathname])

  useEffect(() => {
    document.title = `${findNavItem(role, pathname)?.label || portal.label} · Sentinel Trace`
  }, [pathname, role, portal.label])

  const current = findNavItem(role, pathname)
  const unread = notifications.filter((item) => !item.read).length
  const mobileItems = useMemo(
    () => portal.mobile.map((path) => groups.flatMap((group) => group.items).find((item) => item.to === path)).filter(Boolean),
    [portal.mobile, groups],
  )

  const handleLogout = async () => {
    await logout('logout')
    navigate(portal.login, { replace: true })
  }

  const markAllRead = async () => {
    setNotifications((items) => items.map((item) => ({ ...item, read: true })))
    try {
      await markNotificationsRead({ ids: notifications.map((item) => item.id) })
      toast.success('Notifications cleared', 'All updates are marked as read.')
    } catch {
      toast.error('Could not update notifications', 'Please try again.')
    }
  }

  const submitSearch = (event) => {
    event.preventDefault()
    if (!query.trim()) return
    navigate(`${portal.search.to}?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <div className={cx('portal', role === 'police' && 'portal-dark')}>
      <a className="skip-link" href="#portal-main">Skip to main content</a>

      {sidebarOpen && <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} role="presentation" />}

      <aside className={cx('sidebar', sidebarOpen && 'open')} aria-label={`${portal.label} navigation`}>
        <Link to={`/${role}/dashboard`} className="sidebar-brand">
          <span className="brand-mark"><ShieldCheck aria-hidden="true" /></span>
          <span className="brand-text">
            <span className="brand-name">Sentinel Trace</span>
            <span className="brand-tag">AI Missing Person System</span>
          </span>
          <button
            type="button"
            className="icon-btn mobile-only"
            style={{ marginLeft: 'auto', color: '#c3d0e2' }}
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </Link>

        <div className="sidebar-portal">
          <ShieldCheck aria-hidden="true" />
          {portal.label}
        </div>

        <nav className="sidebar-nav">
          {groups.map((group) => (
            <div key={group.group}>
              <p className="sidebar-group">{group.group}</p>
              {group.items.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) => cx('sidebar-link', isActive && 'active')}
                    title={item.hint}
                  >
                    <Icon aria-hidden="true" />
                    <span className="sidebar-label">{item.label}</span>
                    {item.to === `/${role}/notifications` && unread > 0 && (
                      <span className="sidebar-count">{unread}</span>
                    )}
                  </NavLink>
                )
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <Avatar name={profile?.name || portal.label} size="sm" />
            <div className="sidebar-user-meta">
              <strong>{profile?.name || 'Demo user'}</strong>
              <span>{profile?.rank || portal.shortLabel}</span>
            </div>
          </div>
          <button
            type="button"
            className="sidebar-link"
            style={{ width: '100%', border: 0, background: 'none' }}
            onClick={handleLogout}
          >
            <LogOut aria-hidden="true" />
            <span className="sidebar-label">Sign out securely</span>
          </button>
          <p className="sidebar-system">
            <span className="dot dot-live" style={{ background: '#16a34a' }} />
            DEMO BUILD · NO LIVE DATA
          </p>
        </div>
      </aside>

      <div className="portal-main">
        <header className="topbar">
          <button
            type="button"
            className="icon-btn mobile-only"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={19} />
          </button>

          <div className="topbar-title">
            <div className="topbar-heading">{current?.label || portal.label}</div>
            <p>{current?.hint || portal.tagline}</p>
          </div>

          <div className="topbar-actions">
            <form className="topbar-search" onSubmit={submitSearch} role="search">
              <div className="search-bar">
                <Search aria-hidden="true" />
                <label className="sr-only" htmlFor="global-search">Search this portal</label>
                <input
                  id="global-search"
                  type="search"
                  placeholder={portal.search.placeholder}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>
            </form>

            <button
              type="button"
              className="icon-btn"
              onClick={() => setNotifOpen(true)}
              aria-label={`Open notifications, ${unread} unread`}
            >
              <Bell />
              {unread > 0 && <span className="unread-dot" />}
            </button>

            <Link
              to={portal.profile}
              className="row gap-2"
              style={{ padding: '4px 6px', borderRadius: 8, color: 'inherit' }}
              aria-label={`Open ${role} profile`}
            >
              <Avatar name={profile?.name || portal.label} size="sm" />
              <span className="small strong nowrap" style={{ display: 'none' }}>
                {profile?.name}
              </span>
              <ChevronRight size={14} aria-hidden="true" style={{ color: 'var(--text-muted)' }} />
            </Link>
          </div>
        </header>

        <main className="content" id="portal-main">
          <Outlet />
        </main>

        <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
          <ul>
            {mobileItems.map((item) => {
              const Icon = item.icon
              return (
                <li key={item.to}>
                  <NavLink to={item.to} className={({ isActive }) => cx(isActive && 'active')}>
                    <Icon aria-hidden="true" />
                    {item.label.split(' ')[0]}
                  </NavLink>
                </li>
              )
            })}
            <li>
              <button
                type="button"
                className={cx(notifOpen && 'active')}
                onClick={() => setNotifOpen(true)}
              >
                <Bell aria-hidden="true" />
                Alerts{unread > 0 ? ` (${unread})` : ''}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => setSidebarOpen(true)}>
                <Menu aria-hidden="true" />
                Menu
              </button>
            </li>
          </ul>
        </nav>
      </div>

      <Drawer
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        title="Notifications"
        description={`${unread} unread · ${portal.shortLabel} portal`}
        footer={
          <Link to={`/${role}/notifications`} className="btn btn-primary btn-block" onClick={() => setNotifOpen(false)}>
            View all notifications
          </Link>
        }
      >
        <NotificationPanel
          items={notifications}
          basePath={`/${role}`}
          onMarkAllRead={markAllRead}
          onSelect={(item) =>
            setNotifications((items) => items.map((row) => (row.id === item.id ? { ...row, read: true } : row)))
          }
        />
      </Drawer>
    </div>
  )
}
