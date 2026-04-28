import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import Layout from '../../components/Layout'
import api from '../../services/api'

const Notifications = () => {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications')
      setNotifications(res.data)
    } catch (err) {
      console.error(err)
    }
    setLoading(false)
  }

  useEffect(() => { fetchNotifications() }, [])

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`)
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n))
    } catch (err) {
      console.error(err)
    }
  }

  const markAllAsRead = async () => {
    try {
      await api.put('/notifications/read-all')
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })))
    } catch (err) {
      console.error(err)
    }
  }

  const unreadCount = notifications.filter(n => !n.isRead).length

  const getTypeIcon = (type) => {
    switch (type) {
      case 'LowStock': return '📦'
      case 'CreditReminder': return '💳'
      default: return '🔔'
    }
  }

  const getTypeBadgeStyle = (type) => {
    const colors = {
      LowStock: { bg: '#fef2f2', color: '#dc2626', border: '#fecaca' },
      CreditReminder: { bg: '#fffbeb', color: '#d97706', border: '#fde68a' }
    }
    const c = colors[type] || { bg: '#f0f9ff', color: '#0284c7', border: '#bae6fd' }
    return { background: c.bg, color: c.color, border: `1px solid ${c.border}`, padding: '0.25rem 0.75rem', borderRadius: '1rem', fontSize: '0.75rem', fontWeight: 600 }
  }

  return (
    <Layout role={user?.role}>
      <div style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#1e293b' }}>
              🔔 Notifications
            </h1>
            <p style={{ color: '#64748b' }}>
              {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
            </p>
          </div>
          {unreadCount > 0 && (
            <button onClick={markAllAsRead}
              style={{
                padding: '0.625rem 1.25rem', background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
                color: '#fff', border: 'none', borderRadius: '0.5rem', cursor: 'pointer',
                fontWeight: 600, fontSize: '0.875rem'
              }}>
              ✓ Mark All Read
            </button>
          )}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>Loading...</div>
        ) : notifications.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem', background: '#f8fafc', borderRadius: '0.75rem', color: '#94a3b8' }}>
            <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🔕</div>
            No notifications yet.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {notifications.map(n => (
              <div key={n.id} style={{
                display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.25rem',
                background: n.isRead ? '#fff' : '#f0f9ff', borderRadius: '0.75rem',
                border: `1px solid ${n.isRead ? '#e2e8f0' : '#bae6fd'}`,
                transition: 'all 0.2s', cursor: 'pointer'
              }} onClick={() => !n.isRead && markAsRead(n.id)}>
                <div style={{ fontSize: '1.5rem' }}>{getTypeIcon(n.type)}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <span style={getTypeBadgeStyle(n.type)}>{n.type}</span>
                    {!n.isRead && <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#3b82f6', display: 'inline-block' }} />}
                  </div>
                  <p style={{ margin: 0, color: '#334155', fontWeight: n.isRead ? 400 : 600 }}>{n.message}</p>
                  <p style={{ margin: '0.25rem 0 0', color: '#94a3b8', fontSize: '0.75rem' }}>
                    {new Date(n.createdAt).toLocaleString()}
                  </p>
                </div>
                {!n.isRead && (
                  <button onClick={(e) => { e.stopPropagation(); markAsRead(n.id) }}
                    style={{ padding: '0.375rem 0.75rem', background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: '0.375rem', cursor: 'pointer', fontSize: '0.75rem', color: '#475569' }}>
                    Mark Read
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  )
}

export default Notifications
