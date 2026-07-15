import { useState, useEffect } from 'react'
import api from '../api/client'

const TABS = [
  { id: 'products', label: 'Productos' },
  { id: 'orders',   label: 'Pedidos' },
  { id: 'users',    label: 'Usuarios' },
  { id: 'logs',     label: 'Logs' },
]

export default function Admin() {
  const [tab, setTab] = useState('products')
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [users, setUsers] = useState([])
  const [logs, setLogs] = useState('')
  const [logFilter, setLogFilter] = useState('')
  const [newProduct, setNewProduct] = useState({ name: '', description: '', price: '', category: '', stock: '' })

  useEffect(() => {
    api.get('/admin/products').then(r => setProducts(r.data))
    api.get('/admin/orders').then(r => setOrders(r.data))
    api.get('/admin/users').then(r => setUsers(r.data))
  }, [])

  const fetchLogs = async () => {
    // VULN A05: el filtro se envía sin sanitizar al backend donde se ejecuta en shell
    const url = logFilter ? `/admin/logs?filter=${logFilter}` : '/admin/logs'
    const r = await api.get(url)
    setLogs(r.data.logs || r.data.error || '')
  }

  const createProduct = async (e) => {
    e.preventDefault()
    await api.post('/admin/products', { ...newProduct, price: parseFloat(newProduct.price), stock: parseInt(newProduct.stock) })
    const r = await api.get('/admin/products')
    setProducts(r.data)
    setNewProduct({ name: '', description: '', price: '', category: '', stock: '' })
  }

  const deleteProduct = async (id) => {
    if (!confirm('¿Eliminar este producto?')) return
    await api.delete(`/admin/products/${id}`)
    setProducts(products.filter(p => p.id !== id))
  }

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--red)' }}>root@vulnstore</span>
          <span style={{ color: 'var(--text-dim)', fontSize: '0.7rem' }}>#</span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-muted)' }}>admin panel</span>
        </div>
        <h2 style={{ fontSize: '1.35rem', fontWeight: 700, letterSpacing: '-0.3px' }}>Panel de administración</h2>
      </div>

      {/* Tab bar */}
      <div style={{
        display: 'flex', gap: '2px', marginBottom: '1.5rem',
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)', padding: '3px',
        width: 'fit-content',
      }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            padding: '0.35rem 0.9rem',
            background: tab === t.id ? 'var(--surface2)' : 'transparent',
            color: tab === t.id ? 'var(--text)' : 'var(--text-dim)',
            border: tab === t.id ? '1px solid var(--border)' : '1px solid transparent',
            borderRadius: 'var(--radius)',
            cursor: 'pointer',
            fontSize: '0.8rem',
            fontWeight: tab === t.id ? 500 : 400,
            fontFamily: 'var(--font-sans)',
            transition: 'all 0.15s',
          }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Products */}
      {tab === 'products' && (
        <div>
          <form onSubmit={createProduct} style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
            {[
              { key: 'name', ph: 'Nombre' },
              { key: 'description', ph: 'Descripción' },
              { key: 'price', ph: 'Precio' },
              { key: 'category', ph: 'Categoría' },
              { key: 'stock', ph: 'Stock' },
            ].map(f => (
              <input key={f.key} placeholder={f.ph} value={newProduct[f.key]}
                onChange={e => setNewProduct({ ...newProduct, [f.key]: e.target.value })}
                className="input" style={{ flex: '1 1 140px' }} />
            ))}
            <button type="submit" className="btn btn-green" style={{ flexShrink: 0 }}>+ Añadir</button>
          </form>
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <table className="table">
              <thead>
                <tr>
                  {['ID', 'Nombre', 'Categoría', 'Precio', 'Stock', ''].map(h => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id}>
                    <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-dim)' }}>{p.id}</td>
                    <td style={{ fontWeight: 500 }}>{p.name}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{p.category}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--green)' }}>{Number(p.price).toFixed(2)} €</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{p.stock}</td>
                    <td>
                      <button onClick={() => deleteProduct(p.id)} className="btn btn-red" style={{ padding: '0.2rem 0.6rem', fontSize: '0.75rem' }}>
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Orders */}
      {tab === 'orders' && (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table className="table">
            <thead>
              <tr>
                {['ID', 'Usuario', 'Total', 'Estado', 'Fecha'].map(h => <th key={h}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.id}>
                  <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-dim)' }}>{o.id}</td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>{o.user?.username}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--green)' }}>{Number(o.total).toFixed(2)} €</td>
                  <td>
                    <span style={{
                      fontFamily: 'var(--font-mono)', fontSize: '0.7rem', fontWeight: 600,
                      background: 'var(--green-dim)', color: 'var(--green)',
                      border: '1px solid rgba(63,185,80,0.25)', borderRadius: 'var(--radius)',
                      padding: '2px 7px',
                    }}>
                      {o.status}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.825rem' }}>
                    {new Date(o.createdAt).toLocaleDateString('es-ES')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Users */}
      {tab === 'users' && (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table className="table">
            <thead>
              <tr>
                {['ID', 'Usuario', 'Email', 'Rol', 'Creado'].map(h => <th key={h}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-dim)' }}>{u.id}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 500 }}>{u.username}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.825rem' }}>{u.email}</td>
                  <td>
                    <span style={{
                      fontFamily: 'var(--font-mono)', fontSize: '0.7rem', fontWeight: 700,
                      background: u.role === 'ADMIN' ? 'rgba(248,81,73,0.12)' : 'var(--surface2)',
                      color: u.role === 'ADMIN' ? 'var(--red)' : 'var(--text-muted)',
                      border: `1px solid ${u.role === 'ADMIN' ? 'rgba(248,81,73,0.3)' : 'var(--border)'}`,
                      borderRadius: 'var(--radius)', padding: '2px 7px',
                    }}>
                      {u.role}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.825rem' }}>
                    {new Date(u.createdAt).toLocaleDateString('es-ES')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Logs */}
      {tab === 'logs' && (
        <div>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
            {/* VULN A05: el filtro se pasa sin sanitizar al comando grep en el servidor */}
            <input
              value={logFilter}
              onChange={e => setLogFilter(e.target.value)}
              placeholder="Filtro grep (ej: ERROR, WARNING...)"
              className="input"
              style={{ fontFamily: 'var(--font-mono)' }}
            />
            <button onClick={fetchLogs} className="btn btn-primary">Ver logs</button>
          </div>
          <pre className="terminal green" style={{ minHeight: 220 }}>
            {logs || '# Pulsa "Ver logs" para cargar\n# VULN: este filtro se ejecuta en shell sin sanitizar'}
          </pre>
        </div>
      )}
    </div>
  )
}
