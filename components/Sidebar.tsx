'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Users, PackagePlus, Recycle, Menu, X, LogOut, ChevronDown, Sun, Moon } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useTheme } from '@/context/ThemeContext'

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/nasabah', label: 'Data Nasabah', icon: Users },
  { href: '/setoran', label: 'Catat Setoran', icon: PackagePlus },
  { href: '/riwayat', label: 'Riwayat Setoran', icon: Recycle },
  { href: '/jenis-sampah', label: 'Jenis Sampah', icon: Recycle },
]

interface NavContentProps {
  pathname: string
  onClose: () => void
  showUserMenu: boolean
  setShowUserMenu: (v: boolean) => void
  displayName: string
  displayEmail: string
  user: any
  loading: boolean
  signOut: () => void
  theme: string
  toggleTheme: () => void
}

function NavContent({ pathname, onClose, showUserMenu, setShowUserMenu, displayName, displayEmail, user, loading, signOut, theme, toggleTheme }: NavContentProps) {
  return (
    <>
      {/* Logo */}
      <div style={{ padding: '24px 20px 20px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: 44, height: 44, borderRadius: 10, overflow: 'hidden' }}>
            <img src="/logo.png" alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>Bank Sampah</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Pencatatan Setoran</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ padding: '16px 12px', flex: 1 }}>
        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', color: 'var(--text-muted)', padding: '0 6px 8px', textTransform: 'uppercase' }}>Menu Utama</div>
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className={`nav-item ${pathname === href ? 'active' : ''}`} onClick={onClose} style={{ marginBottom: 4 }}>
            <Icon size={17} />
            {label}
          </Link>
        ))}
      </nav>

      {/* User section */}
      <div style={{ padding: '12px', borderTop: '1px solid var(--border)' }}>
        {!loading && user && (
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 10, cursor: 'pointer', background: showUserMenu ? 'var(--bg-elevated)' : 'transparent', border: '1px solid transparent', transition: 'all 0.2s', fontFamily: 'Plus Jakarta Sans, sans-serif', borderColor: showUserMenu ? 'var(--border-bright)' : 'transparent' }}
              onMouseEnter={e => { if (!showUserMenu) (e.currentTarget as HTMLElement).style.background = 'var(--bg-elevated)' }}
              onMouseLeave={e => { if (!showUserMenu) (e.currentTarget as HTMLElement).style.background = 'transparent' }}
            >
              <div style={{ width: 32, height: 32, borderRadius: 9, flexShrink: 0, background: 'rgba(46,255,126,0.15)', border: '1px solid rgba(46,255,126,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent-green)' }}>{displayName[0]?.toUpperCase()}</span>
              </div>
              <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{displayName}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{displayEmail}</div>
              </div>
              <ChevronDown size={14} color="var(--text-muted)" style={{ transform: showUserMenu ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s', flexShrink: 0 }} />
            </button>

            {showUserMenu && (
              <div style={{ position: 'absolute', bottom: '100%', left: 0, right: 0, marginBottom: 4, background: 'var(--bg-elevated)', border: '1px solid var(--border-bright)', borderRadius: 12, overflow: 'hidden', boxShadow: '0 -8px 24px rgba(0,0,0,0.3)' }}>
                <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 2 }}>Login sebagai</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', wordBreak: 'break-all' }}>{displayEmail}</div>
                </div>
                <button
                  onClick={() => { setShowUserMenu(false); signOut() }}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)', fontSize: 14, fontWeight: 600, fontFamily: 'Plus Jakarta Sans, sans-serif', transition: 'background 0.15s' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,77,109,0.08)'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'none'}
                >
                  <LogOut size={16} />
                  Keluar
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Toggle Dark/Light */}
      <div style={{ padding: '12px', borderTop: '1px solid var(--border)' }}>
        <button
          onClick={toggleTheme}
          style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '10px 12px', borderRadius: 10, cursor: 'pointer', background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-secondary)', fontSize: 13, fontWeight: 600, fontFamily: 'Plus Jakarta Sans, sans-serif', transition: 'all 0.2s' }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--accent-green)'; (e.currentTarget as HTMLElement).style.color = 'var(--accent-green)' }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLElement).style.color = 'var(--text-secondary)' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {theme === 'dark' ? <Moon size={15} /> : <Sun size={15} />}
            <span>{theme === 'dark' ? 'Mode Gelap' : 'Mode Terang'}</span>
          </div>
          <div style={{ width: 40, height: 22, borderRadius: 100, background: theme === 'dark' ? 'var(--accent-green)' : 'var(--border-bright)', position: 'relative', transition: 'background 0.3s', flexShrink: 0 }}>
            <div style={{ position: 'absolute', top: 2, left: theme === 'dark' ? 20 : 2, width: 18, height: 18, borderRadius: '50%', background: 'white', transition: 'left 0.3s' }} />
          </div>
        </button>
      </div>
    </>
  )
}

export default function Sidebar() {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const { user, signOut, loading } = useAuth()
  const { theme, toggleTheme } = useTheme()

  const displayName = user?.user_metadata?.nama || user?.email?.split('@')[0] || 'Admin'
  const displayEmail = user?.email || ''

  const props = { pathname, onClose: () => setMobileOpen(false), showUserMenu, setShowUserMenu, displayName, displayEmail, user, loading, signOut, theme, toggleTheme }

  return (
    <>
      <button onClick={() => setMobileOpen(true)} style={{ position: 'fixed', top: 16, left: 16, zIndex: 40, padding: '8px', borderRadius: 10, display: 'none', background: 'var(--bg-card)', border: '1px solid var(--border)', cursor: 'pointer', color: 'var(--text-primary)' }} id="mobile-menu-btn">
        <Menu size={20} />
      </button>

      <div style={{ width: 240, minHeight: '100vh', background: 'var(--bg-secondary)', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', position: 'fixed', left: 0, top: 0, bottom: 0, zIndex: 30 }} className="sidebar-desktop">
        <NavContent {...props} />
      </div>

      {mobileOpen && (
        <div className="modal-overlay" onClick={() => setMobileOpen(false)}>
          <div style={{ position: 'fixed', left: 0, top: 0, bottom: 0, width: 240, background: 'var(--bg-secondary)', borderRight: '1px solid var(--border-bright)', display: 'flex', flexDirection: 'column', animation: 'slideInLeft 0.2s ease' }} onClick={e => e.stopPropagation()}>
            <button onClick={() => setMobileOpen(false)} style={{ position: 'absolute', top: 12, right: 12, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
              <X size={20} />
            </button>
            <NavContent {...props} />
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) { .sidebar-desktop { display: none !important; } #mobile-menu-btn { display: flex !important; } }
        @keyframes slideInLeft { from { transform: translateX(-100%); } to { transform: translateX(0); } }
      `}</style>
    </>
  )
}