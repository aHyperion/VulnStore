import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api/client'

export default function Register() {
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const res = await api.post('/auth/register', form)
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('user', JSON.stringify({
        username: res.data.username,
        role: res.data.role,
        userId: res.data.userId
      }))
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrarse')
    }
  }

  return (
    <div style={{ maxWidth: 380, margin: '5rem auto' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '2rem', marginBottom: '0.75rem' }}>👤</div>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Crear cuenta</h2>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)', marginTop: '0.25rem' }}>
          Nuevo usuario en VulnStore
        </p>
      </div>

      {/* Card */}
      <div className="card" style={{ padding: '1.75rem' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={labelStyle}>Usuario</label>
            <input
              placeholder="tu_usuario"
              value={form.username}
              onChange={e => setForm({ ...form, username: e.target.value })}
              className="input"
              style={{ fontFamily: 'var(--font-mono)' }}
            />
          </div>
          <div>
            <label style={labelStyle}>Email</label>
            <input
              type="email"
              placeholder="correo@ejemplo.com"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label style={labelStyle}>Contraseña</label>
            <input
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              className="input"
            />
          </div>

          {error && (
            <div style={{
              background: 'var(--red-dim)', border: '1px solid rgba(248,81,73,0.3)',
              borderRadius: 'var(--radius)', padding: '0.6rem 0.8rem',
              fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--red)',
            }}>
              ✗ {error}
            </div>
          )}

          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.65rem', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            Crear cuenta →
          </button>
        </form>
      </div>

      <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.85rem', color: 'var(--text-dim)' }}>
        ¿Ya tienes cuenta?{' '}
        <Link to="/login" style={{ color: 'var(--blue)' }}>Inicia sesión</Link>
      </p>
    </div>
  )
}

const labelStyle = {
  display: 'block',
  fontSize: '0.75rem',
  fontWeight: 600,
  color: 'var(--text-muted)',
  letterSpacing: '0.04em',
  textTransform: 'uppercase',
  marginBottom: '0.4rem',
}
