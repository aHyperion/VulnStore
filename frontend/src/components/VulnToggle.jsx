import { useState, useEffect } from 'react'
import api from '../api/client'

/**
 * Toggle reutilizable que sincroniza el estado vulnerable/seguro con el backend.
 * Props:
 *   vuln     — nombre del enum Vuln en el backend (SQLI, XSS, IDOR, CRYPTO, CMDI, MISCONFIG)
 *   onChange — callback(isSecure: boolean) invocado tras cada cambio
 */
export default function VulnToggle({ vuln, onChange }) {
  const [secure, setSecure] = useState(false)
  const [loading, setLoading] = useState(true)
  const [toggling, setToggling] = useState(false)

  useEffect(() => {
    api.get('/vuln-config')
      .then(r => { setSecure(r.data[vuln]?.secure ?? false) })
      .catch(() => {})
      .finally(() => { setLoading(false) })
  }, [vuln])

  const toggle = async () => {
    setToggling(true)
    try {
      const r = await api.post(`/vuln-config/${vuln}/toggle`)
      const newSecure = r.data.secure
      setSecure(newSecure)
      onChange?.(newSecure)
    } finally {
      setToggling(false)
    }
  }

  if (loading) return null

  return (
    <div style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.6rem',
      background: secure ? 'var(--green-dim)' : 'var(--red-dim)',
      border: `1px solid ${secure ? 'rgba(63,185,80,0.35)' : 'rgba(248,81,73,0.35)'}`,
      borderRadius: 'var(--radius-lg)',
      padding: '0.45rem 0.9rem',
      userSelect: 'none',
      transition: 'background 0.25s, border-color 0.25s',
    }}>
      <span style={{
        fontFamily: 'var(--font-mono)', fontSize: '0.72rem',
        color: 'var(--red)', fontWeight: secure ? 400 : 700,
        opacity: secure ? 0.5 : 1, transition: 'opacity 0.25s',
      }}>
        ⚠ Vuln
      </span>

      <button
        onClick={toggle}
        disabled={toggling}
        aria-label="Toggle modo seguro"
        style={{
          position: 'relative',
          width: '40px', height: '22px',
          borderRadius: '11px',
          border: 'none',
          cursor: toggling ? 'wait' : 'pointer',
          background: secure ? 'var(--green)' : 'var(--border2)',
          transition: 'background 0.25s',
          padding: 0, flexShrink: 0,
        }}
      >
        <span style={{
          position: 'absolute',
          top: '3px',
          left: secure ? '20px' : '3px',
          width: '16px', height: '16px',
          borderRadius: '50%',
          background: 'white',
          transition: 'left 0.25s',
          display: 'block',
          boxShadow: '0 1px 3px rgba(0,0,0,0.4)',
        }} />
      </button>

      <span style={{
        fontFamily: 'var(--font-mono)', fontSize: '0.72rem',
        color: 'var(--green)', fontWeight: secure ? 700 : 400,
        opacity: secure ? 1 : 0.5, transition: 'opacity 0.25s',
      }}>
        ✓ Secure
      </span>
    </div>
  )
}
