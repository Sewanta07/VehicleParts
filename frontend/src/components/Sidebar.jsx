import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/* Inline SVG Icons */
const icons = {
  dashboard: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>,
  reports: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
  parts: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>,
  vendors: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  staff: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  customer: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  invoice: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>,
  search: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  history: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  calendar: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
  profile: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  logout: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
  car: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 16H9m10 0h3v-3.15a1 1 0 0 0-.84-.99L16 11l-2.7-3.6a1 1 0 0 0-.8-.4H5.24a2 2 0 0 0-1.8 1.1l-.8 1.63A6 6 0 0 0 2 12.42V16h2"/><circle cx="6.5" cy="16.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/></svg>,
}

const adminLinks = [
  { label: 'Dashboard', path: '/admin/dashboard', icon: icons.dashboard },
  { label: 'Financial Reports', path: '/admin/reports', icon: icons.reports },
  { label: 'Parts Management', path: '/admin/parts', icon: icons.parts },
  { label: 'Vendor Management', path: '/admin/vendors', icon: icons.vendors },
  { label: 'Purchase Invoices', path: '/admin/purchase-invoices', icon: icons.invoice },
  { label: 'Staff Management', path: '/admin/staff', icon: icons.staff },
  { label: 'Notifications', path: '/admin/notifications', icon: icons.history },
  { label: 'My Profile', path: '/admin/profile', icon: icons.profile },
]
const staffLinks = [
  { label: 'Dashboard', path: '/staff/dashboard', icon: icons.dashboard },
  { label: 'Register Customer', path: '/staff/register-customer', icon: icons.customer },
  { label: 'Create Invoice', path: '/staff/create-invoice', icon: icons.invoice },
  { label: 'Sales Invoices', path: '/staff/invoices', icon: icons.invoice },
  { label: 'Search Customer', path: '/staff/search', icon: icons.search },
  { label: 'Customer Reports', path: '/staff/reports', icon: icons.reports },
  { label: 'My Profile', path: '/staff/profile', icon: icons.profile },
]
const customerLinks = [
  { label: 'Dashboard', path: '/customer/dashboard', icon: icons.dashboard },
  { label: 'Purchase History', path: '/customer/history', icon: icons.history },
  { label: 'Appointments', path: '/customer/appointments', icon: icons.calendar },
  { label: 'Part Requests', path: '/customer/part-requests', icon: icons.parts },
  { label: 'Reviews', path: '/customer/reviews', icon: icons.staff },
  { label: 'My Profile', path: '/customer/profile', icon: icons.profile },
]

const Sidebar = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const links = user?.role === 'Admin' ? adminLinks : user?.role === 'Staff' ? staffLinks : customerLinks

  const roleColors = {
    Admin: { bg: '#EEF2FF', color: '#4F46E5' },
    Staff: { bg: '#FFFBEB', color: '#92400E' },
    Customer: { bg: '#ECFDF5', color: '#065F46' },
  }
  const rc = roleColors[user?.role] || roleColors.Customer

  return (
    <div style={{
      width: 260, minHeight: '100vh', background: '#fff', borderRight: '1px solid #E5E7EB',
      display: 'flex', flexDirection: 'column', padding: 0
    }}>
      {/* Brand */}
      <div style={{ padding: '24px 20px 20px', borderBottom: '1px solid #F3F4F6' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, #4F46E5, #7C3AED)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff'
          }}>
            {icons.car}
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#111827' }}>VehicleParts</div>
            <div style={{ fontSize: 11, color: '#9CA3AF' }}>Management System</div>
          </div>
        </div>
        {/* User info */}
        <div style={{
          background: '#F9FAFB', borderRadius: 10, padding: '10px 12px',
          display: 'flex', alignItems: 'center', gap: 10
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: `linear-gradient(135deg, ${rc.bg}, ${rc.color}20)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 13, fontWeight: 600, color: rc.color
          }}>
            {(user?.name || 'U').charAt(0).toUpperCase()}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 500, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.name || 'User'}
            </div>
            <span style={{
              fontSize: 10, padding: '1px 8px', borderRadius: 20, fontWeight: 600,
              background: rc.bg, color: rc.color, textTransform: 'uppercase', letterSpacing: 0.5
            }}>{user?.role}</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: '12px 12px', overflowY: 'auto' }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: '#9CA3AF', padding: '8px 12px', textTransform: 'uppercase', letterSpacing: 0.5 }}>
          Menu
        </div>
        {links.map(link => {
          const active = location.pathname === link.path
          return (
            <div
              key={link.path}
              onClick={() => navigate(link.path)}
              style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 12px', borderRadius: 10, marginBottom: 2,
                cursor: 'pointer', fontSize: 14, fontWeight: active ? 500 : 400,
                color: active ? '#4F46E5' : '#4B5563',
                background: active ? '#EEF2FF' : 'transparent',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={e => { if (!active) { e.currentTarget.style.background = '#F9FAFB'; e.currentTarget.style.color = '#111827' }}}
              onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#4B5563' }}}
            >
              <span style={{ opacity: active ? 1 : 0.7 }}>{link.icon}</span>
              {link.label}
            </div>
          )
        })}
      </nav>

      {/* Logout */}
      <div style={{ padding: '12px 12px 20px', borderTop: '1px solid #F3F4F6' }}>
        <div
          onClick={() => { logout(); navigate('/login') }}
          style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 12px', borderRadius: 10, cursor: 'pointer',
            fontSize: 14, color: '#EF4444', transition: 'all 0.15s ease'
          }}
          onMouseEnter={e => { e.currentTarget.style.background = '#FEF2F2' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent' }}
        >
          {icons.logout}
          Logout
        </div>
      </div>
    </div>
  )
}

export default Sidebar
