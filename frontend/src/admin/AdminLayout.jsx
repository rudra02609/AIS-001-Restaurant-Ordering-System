import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { ClipboardList, LayoutDashboard, LogOut, Menu, Settings as SettingsIcon, UtensilsCrossed, X } from 'lucide-react'
import Logo from '../components/Logo.jsx'
import { useAdmin } from '../context/AdminContext.jsx'
import AdminLoginDialog from './AdminLoginDialog.jsx'

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/menu', label: 'Menu', icon: UtensilsCrossed },
  { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
  { to: '/admin/settings', label: 'Settings', icon: SettingsIcon },
]

export default function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [loginOpen, setLoginOpen] = useState(false)
  const { admin, isAuthenticated, logout, isLoading } = useAdmin()

  if (!isAuthenticated && !isLoading) {
    return (
      <div className="admin">
        <div className="admin-login-page">
          <div className="admin-login-card">
            <Logo dark className="admin-logo--login" />
            <h1>Admin Access</h1>
            <p>Sign in to manage menu, orders and settings</p>
            <button type="button" className="btn btn--forest" onClick={() => setLoginOpen(true)}>
              Sign in
            </button>
          </div>
        </div>
        <AdminLoginDialog open={loginOpen} onClose={() => setLoginOpen(false)} />
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="admin">
        <div className="admin-login-page">
          <p>Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="admin">
      {mobileOpen && <div className="admin-backdrop" onClick={() => setMobileOpen(false)} />}
      <aside className={`admin-sidebar ${mobileOpen ? 'admin-sidebar--open' : ''}`}>
        <div className="admin-sidebar__top">
          <Logo to="/admin" className="admin-logo" />
          <button type="button" className="admin-sidebar__close" aria-label="Close navigation" onClick={() => setMobileOpen(false)}>
            <X size={18} />
          </button>
        </div>
        <span className="admin-sidebar__label">Workspace</span>
        <nav className="admin-nav" aria-label="Admin">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `admin-nav__link ${isActive ? 'admin-nav__link--active' : ''}`}
                onClick={() => setMobileOpen(false)}
              >
                <Icon size={17} />
                {item.label}
              </NavLink>
            )
          })}
        </nav>
        <div className="admin-workspace">
          <strong>{admin?.name || 'Admin'}</strong>
          <span>{admin?.role || 'Administrator'}</span>
        </div>
        <button type="button" className="admin-sidebar__logout" onClick={logout}>
          <LogOut size={15} />
          Sign out
        </button>
      </aside>

      <div className="admin-main">
        <header className="admin-mobilebar">
          <button type="button" className="admin-sidebar__open" aria-label="Open navigation" onClick={() => setMobileOpen(true)}>
            <Menu size={18} />
          </button>
          <Logo to="/admin" className="admin-logo admin-logo--mobile" dark />
          <span>AIS-001</span>
        </header>
        <div className="admin-content">
          <Outlet />
          <p className="admin-foot">AIS-001 / ACE INTELLIGENCE SYSTEMS / DEMO DATA</p>
        </div>
      </div>
    </div>
  )
}
