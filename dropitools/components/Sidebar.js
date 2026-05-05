'use client'
import { useRouter, usePathname } from 'next/navigation'
import { supabase } from '../lib/supabase'

export default function Sidebar({ role, userName }) {
  const router = useRouter()
  const path = usePathname()

  const clientLinks = [
    { href: '/dashboard/calculadora', label: 'Calculadora', icon: 'M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 11h.01M12 11h.01M15 11h.01M4 19h16a2 2 0 002-2V7a2 2 0 00-2-2H4a2 2 0 00-2 2v10a2 2 0 002 2z' },
    { href: '/dashboard/publicidad', label: 'Publicidad', icon: 'M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z' },
    { href: '/dashboard/gastos', label: 'Gastos', icon: 'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2z' },
    { href: '/dashboard/proyeccion', label: 'Proyección', icon: 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6' },
  ]

  const adminLinks = [
    { href: '/admin', label: 'Usuarios', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z' },
    { href: '/admin/datos', label: 'Datos clientes', icon: 'M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582 4 8 4' },
  ]

  const links = role === 'admin' ? adminLinks : clientLinks

  const logout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  const initials = userName ? userName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() : '?'

  return (
    <div style={{ width: 220, minHeight: '100vh', background: 'var(--bg2)', borderRight: '0.5px solid var(--border)', display: 'flex', flexDirection: 'column', padding: '1.25rem 0.75rem', flexShrink: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 0.5rem', marginBottom: '2rem' }}>
        <div style={{ width: 34, height: 34, background: 'var(--accent)', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <svg width="18" height="18" fill="none" stroke="#fff" strokeWidth="1.8" viewBox="0 0 24 24">
            <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
          </svg>
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', letterSpacing: '-0.01em' }}>DropiTools</div>
          {role === 'admin' && <div style={{ fontSize: 10, color: 'var(--accent2)', fontWeight: 500 }}>ADMIN</div>}
        </div>
      </div>

      <nav style={{ flex: 1 }}>
        <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 500, letterSpacing: '0.08em', padding: '0 0.75rem', marginBottom: 8 }}>
          {role === 'admin' ? 'GESTIÓN' : 'HERRAMIENTAS'}
        </div>
        {links.map(link => {
          const active = path === link.href
          return (
            <div key={link.href} onClick={() => router.push(link.href)}
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', borderRadius: 9, cursor: 'pointer', marginBottom: 2,
                background: active ? 'var(--accent-bg)' : 'transparent',
                color: active ? 'var(--accent2)' : 'var(--text2)',
                borderLeft: active ? '2px solid var(--accent)' : '2px solid transparent',
                fontSize: 14, fontWeight: active ? 500 : 400, transition: 'all 0.15s'
              }}>
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path d={link.icon}/>
              </svg>
              {link.label}
            </div>
          )
        })}
      </nav>

      <div style={{ borderTop: '0.5px solid var(--border)', paddingTop: '1rem', marginTop: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 8px', marginBottom: 8 }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--bg4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 600, color: 'var(--accent2)', flexShrink: 0 }}>{initials}</div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{userName}</div>
            <div style={{ fontSize: 11, color: 'var(--text3)' }}>{role === 'admin' ? 'Administrador' : 'Cliente'}</div>
          </div>
        </div>
        <button onClick={logout} style={{ width: '100%', fontSize: 13, color: 'var(--text2)', background: 'transparent', border: '0.5px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px' }}>
          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
          Cerrar sesión
        </button>
      </div>
    </div>
  )
}
