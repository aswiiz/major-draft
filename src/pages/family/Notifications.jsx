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

export default function FamilyNotifications() {
  const toast = useToast()
  const [tab, setTab] = useState('all')
  const { data, loading, error, reload } = useAsyncData(() => listNotifications('family'), [])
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
      toast.error('Could not update notifications', 'Please try again.')
    }
  }

  const visible = tab === 'unread' ? unread : items

  return (
    <>
      <PageHeader
        title="Notifications"
        description="Case updates, verified detection alerts and account messages."
        actions={
          <Button variant="default" icon={CheckCheck} onClick={markAll} disabled={!unread.length}>
            Mark all read
          </Button>
        }
      />

      <div className="card">
        <Tabs
          tabs={[
            { id: 'all', label: 'All notifications', count: items.length },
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
              <Skeleton height={54} radius={8} />
            </div>
          ) : error ? (
            <ErrorState message={error.message} onRetry={reload} />
          ) : (
            <NotificationPanel
              items={visible}
              basePath="/family"
              onMarkAllRead={markAll}
              onSelect={(item) =>
                setItems((current) => current.map((row) => (row.id === item.id ? { ...row, read: true } : row)))
              }
              emptyMessage={
                tab === 'unread'
                  ? 'No unread notifications. New verified updates will appear here.'
                  : undefined
              }
            />
          )}
        </div>
        <div className="card-foot">
          <span className="row gap-2"><Bell size={13} aria-hidden="true" /> Notifications are only issued after police review.</span>
          <span className="xs">Demo data</span>
        </div>
      </div>
    </>
  )
}
