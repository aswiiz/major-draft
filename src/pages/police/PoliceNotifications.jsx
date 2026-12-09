import { useEffect, useState } from 'react'
import { Bell, CheckCheck } from 'lucide-react'
import PageHeader from '../../components/shared/PageHeader'
import NotificationPanel from '../../components/shared/NotificationPanel'
import Button from '../../components/ui/Button'
import Tabs from '../../components/ui/Tabs'
import { useAsyncData } from '../../hooks'
import { listNotifications, markNotificationsRead } from '../../services/notificationService'
import { useToast } from '../../lib/toast'
import { ErrorState, Skeleton } from '../../components/ui/Feedback'

export default function PoliceNotifications() {
  const toast = useToast()
  const [tab, setTab] = useState('all')
  const { data, loading, error, reload } = useAsyncData(() => listNotifications('police'), [])
  const [items, setItems] = useState([])

  useEffect(() => {
    if (data) setItems(data)
  }, [data])

  const unread = items.filter((item) => !item.read)

  const markAll = async () => {
    setItems((current) => current.map((item) => ({ ...item, read: true })))
    try {
      await markNotificationsRead({ ids: items.map((item) => item.id) })
      toast.success('All notifications marked as read')
    } catch {
      toast.error('Could not update notifications')
    }
  }

  return (
    <>
      <PageHeader
        title="Notifications"
        description="Verification requests, camera faults and operational escalations."
        actions={<Button variant="default" icon={CheckCheck} onClick={markAll} disabled={!unread.length}>Mark all read</Button>}
      />

      <div className="card">
        <Tabs
          tabs={[
            { id: 'all', label: 'All', count: items.length },
            { id: 'unread', label: 'Unread', count: unread.length },
          ]}
          value={tab}
          onChange={setTab}
        />
        <div className="card-body" style={{ padding: 0 }}>
          {loading ? (
            <div style={{ padding: 20 }} className="col gap-3">
              <Skeleton height={54} radius={8} />
              <Skeleton height={54} radius={8} />
            </div>
          ) : error ? (
            <ErrorState message={error.message} onRetry={reload} />
          ) : (
            <NotificationPanel
              items={tab === 'unread' ? unread : items}
              basePath="/police"
              onMarkAllRead={markAll}
              onSelect={(item) => setItems((current) => current.map((row) => (row.id === item.id ? { ...row, read: true } : row)))}
            />
          )}
        </div>
        <div className="card-foot">
          <span className="row gap-2"><Bell size={13} aria-hidden="true" /> Critical alerts also page the duty officer in production.</span>
          <span className="xs">Demo data</span>
        </div>
      </div>
    </>
  )
}
