import { Link, useLocation, useNavigate } from 'react-router-dom'

const VULNS = [
  { path: '/demo/sqli',      label: 'SQL Injection', tag: 'A03', color: '#ef4444' },
  { path: '/demo/xss',       label: 'XSS',           tag: 'A03', color: '#f97316' },
  { path: '/demo/idor',      label: 'IDOR',           tag: 'A01', color: '#a855f7' },
  { path: '/demo/crypto',    label: 'Crypto',         tag: 'A02', color: '#3b82f6' },
  { path: '/demo/cmdi',      label: 'CMDi',           tag: 'A03', color: '#ec4899' },
  { path: '/demo/misconfig', label: 'Misconfig',      tag: 'A05', color: '#14b8a6' },
]

export default function Navbar() {
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const navigate = useNavigate()
  const location = useLocation()

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  const isActive = (path) => location.pathname.startsWith(path)

  return (
    <nav style={{
      background: '#0d0d14',
      borderBottom: '1px solid #1e1e2e',
      fontFamily: '"Inter", "system-ui", sans-serif',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        height: '52px',
        padding: '0 1.5rem',
        gap: '0',
      }}>

        {/* Logo */}
        <Link to="/" style={{
          color: 'white',
          fontWeight: 700,
          fontSize: '1rem',
          textDecoration: 'none',
          letterSpacing: '-0.4px',
          display: 'flex',
          alignItems: 'center',
          gap: '0.45rem',
          marginRight: '1.25rem',
          flexShrink: 0,
        }}>
          <span style={{ fontSize: '1.1rem' }}>🛒</span>
          <span>VulnStore</span>
        </Link>

        {/* Separador */}
        <div style={{ width: '1px', height: '20px', background: '#252535', marginRight: '1.25rem', flexShrink: 0 }} />

        {/* Vuln tabs */}
        <div style={{ display: 'flex', alignItems: 'stretch', height: '100%', gap: '2px', flex: 1 }}>
          {VULNS.map(v => {
            const active = isActive(v.path)
            return (
              <Link
                key={v.path}
                to={v.path}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0 0.85rem',
                  textDecoration: 'none',
                  fontSize: '0.8rem',
                  fontWeight: active ? 500 : 400,
                  color: active ? 'white' : '#6b7280',
                  borderBottom: active ? `2px solid ${v.color}` : '2px solid transparent',
                  borderTop: '2px solid transparent',
                  transition: 'color 0.15s, border-color 0.15s',
                  whiteSpace: 'nowrap',
                  letterSpacing: '0.01em',
                }}
                onMouseEnter={e => { if (!active) e.currentTarget.style.color = '#cbd5e1' }}
                onMouseLeave={e => { if (!active) e.currentTarget.style.color = '#6b7280' }}
              >
                <span style={{
                  background: active ? v.color : '#1e1e2e',
                  color: active ? 'white' : v.color,
                  fontSize: '0.58rem',
                  fontWeight: 700,
                  padding: '2px 5px',
                  borderRadius: '3px',
                  letterSpacing: '0.04em',
                  fontVariantNumeric: 'tabular-nums',
                  transition: 'background 0.15s, color 0.15s',
                }}>
                  {v.tag}
                </span>
                {v.label}
              </Link>
            )
          })}
        </div>

        {/* Zona derecha: links de usuario + auth */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginLeft: '1rem', flexShrink: 0 }}>
          {user && (
            <Link to="/orders" style={rightLink(isActive('/orders'))}>Pedidos</Link>
          )}
          {user?.role === 'ADMIN' && (
            <Link to="/admin" style={rightLink(isActive('/admin'))}>Admin</Link>
          )}

          {user ? (
            <>
              <div style={{ width: '1px', height: '16px', background: '#252535', margin: '0 0.25rem' }} />
              <span style={{
                color: '#9ca3af',
                fontSize: '0.78rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.3rem',
              }}>
                <span style={{ color: '#4b5563', fontSize: '0.7rem' }}>◉</span>
                {user.username}
              </span>
              <button
                onClick={logout}
                style={{
                  background: 'transparent',
                  color: '#4b5563',
                  border: '1px solid #1e1e2e',
                  padding: '0.25rem 0.65rem',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  fontSize: '0.75rem',
                  letterSpacing: '0.01em',
                  transition: 'color 0.15s, border-color 0.15s',
                }}
                onMouseEnter={e => { e.currentTarget.style.color = '#9ca3af'; e.currentTarget.style.borderColor = '#374151' }}
                onMouseLeave={e => { e.currentTarget.style.color = '#4b5563'; e.currentTarget.style.borderColor = '#1e1e2e' }}
              >
                Salir
              </button>
            </>
          ) : (
            <>
              <Link to="/login" style={{
                color: '#6b7280',
                textDecoration: 'none',
                fontSize: '0.8rem',
                padding: '0.25rem 0.5rem',
                transition: 'color 0.15s',
              }}
                onMouseEnter={e => e.currentTarget.style.color = '#cbd5e1'}
                onMouseLeave={e => e.currentTarget.style.color = '#6b7280'}
              >
                Entrar
              </Link>
              <Link to="/register" style={{
                background: '#2563eb',
                color: 'white',
                textDecoration: 'none',
                fontSize: '0.78rem',
                fontWeight: 500,
                padding: '0.28rem 0.8rem',
                borderRadius: '5px',
                letterSpacing: '0.01em',
                transition: 'background 0.15s',
              }}
                onMouseEnter={e => e.currentTarget.style.background = '#1d4ed8'}
                onMouseLeave={e => e.currentTarget.style.background = '#2563eb'}
              >
                Registro
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}

const rightLink = (active) => ({
  color: active ? '#e2e8f0' : '#6b7280',
  textDecoration: 'none',
  fontSize: '0.8rem',
  fontWeight: active ? 500 : 400,
  padding: '0.25rem 0.4rem',
  transition: 'color 0.15s',
})
