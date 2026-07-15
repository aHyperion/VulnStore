import { useState } from 'react'

/**
 * Layout reutilizable para todas las páginas de vulnerabilidad.
 */
export default function VulnPage({ title, owasp, color, description, secure, toggle, vulnCode, safeCode, children }) {
  const [showCode, setShowCode] = useState(false)

  return (
    <div style={{ maxWidth: '860px', margin: '0 auto' }}>

      {/* Cabecera */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <span style={{
              background: color, color: 'white',
              fontFamily: 'var(--font-mono)', fontSize: '0.65rem', fontWeight: 700,
              padding: '2px 7px', borderRadius: '4px', letterSpacing: '0.04em',
            }}>
              {owasp}
            </span>
            <span style={{
              background: secure ? 'var(--green-dim)' : 'var(--red-dim)',
              color: secure ? 'var(--green)' : 'var(--red)',
              fontFamily: 'var(--font-mono)', fontSize: '0.65rem', fontWeight: 700,
              padding: '2px 8px', borderRadius: '4px',
              border: `1px solid ${secure ? 'rgba(63,185,80,0.3)' : 'rgba(248,81,73,0.3)'}`,
              letterSpacing: '0.04em',
            }}>
              {secure ? '✓ MODO SEGURO' : '⚠ MODO VULNERABLE'}
            </span>
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.3px' }}>{title}</h1>
        </div>
        {toggle}
      </div>

      {/* Descripción */}
      <p style={{
        fontSize: '0.875rem', lineHeight: 1.7, marginBottom: '1.5rem',
        borderLeft: `3px solid ${color}`, paddingLeft: '0.9rem',
        color: 'var(--text-muted)',
      }}>
        {description}
      </p>

      {/* Demo interactiva */}
      <div style={{
        background: 'var(--surface)',
        border: `1px solid ${secure ? 'rgba(63,185,80,0.25)' : 'rgba(248,81,73,0.15)'}`,
        borderRadius: 'var(--radius-lg)',
        padding: '1.25rem',
        marginBottom: '1rem',
        transition: 'border-color 0.3s',
      }}>
        {/* Terminal bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.1rem' }}>
          <div style={{ display: 'flex', gap: '5px' }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#ff5f57', display: 'block' }} />
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#febc2e', display: 'block' }} />
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: secure ? '#3fb950' : '#484f58', display: 'block' }} />
          </div>
          <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-dim)', fontSize: '0.72rem', marginLeft: '0.25rem' }}>
            demo — {secure ? 'secure mode' : 'vulnerable mode'}
          </span>
        </div>
        {children}
      </div>

      {/* Toggle código */}
      <button
        onClick={() => setShowCode(v => !v)}
        className="btn btn-ghost"
        style={{ fontSize: '0.78rem', padding: '0.35rem 0.85rem', marginBottom: '0.75rem', fontFamily: 'var(--font-mono)' }}
      >
        {showCode ? '▲ ocultar código' : '▼ ver código'}
      </button>

      {showCode && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          {/* Vulnerable */}
          <div>
            <div style={{
              background: 'var(--red-dim)', border: '1px solid rgba(248,81,73,0.3)',
              borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0', padding: '0.4rem 0.85rem',
            }}>
              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--red)', fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.06em' }}>
                ⚠ VULNERABLE
              </span>
            </div>
            <pre style={{
              background: 'var(--bg)', margin: 0,
              borderRadius: '0 0 var(--radius-lg) var(--radius-lg)',
              border: '1px solid rgba(248,81,73,0.15)', borderTop: 'none',
              padding: '0.85rem 1rem', color: '#ff8a80',
              fontFamily: 'var(--font-mono)', fontSize: '0.78rem',
              overflowX: 'auto', whiteSpace: 'pre-wrap', lineHeight: 1.6,
            }}>
              {vulnCode}
            </pre>
          </div>
          {/* Seguro */}
          <div>
            <div style={{
              background: 'var(--green-dim)', border: '1px solid rgba(63,185,80,0.3)',
              borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0', padding: '0.4rem 0.85rem',
            }}>
              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--green)', fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.06em' }}>
                ✓ SEGURO
              </span>
            </div>
            <pre style={{
              background: 'var(--bg)', margin: 0,
              borderRadius: '0 0 var(--radius-lg) var(--radius-lg)',
              border: '1px solid rgba(63,185,80,0.15)', borderTop: 'none',
              padding: '0.85rem 1rem', color: '#a8e6cf',
              fontFamily: 'var(--font-mono)', fontSize: '0.78rem',
              overflowX: 'auto', whiteSpace: 'pre-wrap', lineHeight: 1.6,
            }}>
              {safeCode}
            </pre>
          </div>
        </div>
      )}
    </div>
  )
}
