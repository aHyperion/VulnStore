import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'

const CATEGORY_ICONS = {
  'Electronics': '⚡',
  'Books': '📖',
  'Clothing': '👕',
  'Tools': '🔧',
  'Software': '💾',
  'Hardware': '🖥',
}

export default function Catalog() {
  const [products, setProducts] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/products').then(r => {
      setProducts(r.data)
      setLoading(false)
    })
  }, [])

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!searchQuery.trim()) { setSearchResults(null); return }
    // VULN A05: el parámetro se envía sin codificación adicional al backend,
    // donde se concatena directamente en SQL
    const res = await api.get(`/products/search?q=${searchQuery}`)
    setSearchResults(res.data)
  }

  const clearSearch = () => { setSearchResults(null); setSearchQuery('') }
  const displayed = searchResults ?? products

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--green)' }}>~/vulnstore</span>
          <span style={{ color: 'var(--text-dim)', fontSize: '0.7rem' }}>$</span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-muted)' }}>ls products/</span>
        </div>
        <h2 style={{ fontSize: '1.35rem', fontWeight: 700, letterSpacing: '-0.3px' }}>Catálogo</h2>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.75rem', maxWidth: '560px' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <span style={{
            position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)',
            color: 'var(--text-dim)', fontSize: '0.85rem', pointerEvents: 'none',
          }}>🔍</span>
          <input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Buscar productos..."
            className="input"
            style={{ paddingLeft: '2.2rem' }}
          />
        </div>
        <button type="submit" className="btn btn-primary">Buscar</button>
        {searchResults && (
          <button type="button" onClick={clearSearch} className="btn btn-ghost">✕</button>
        )}
      </form>

      {/* Results label */}
      {searchResults && (
        <div style={{ marginBottom: '1rem', fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text-dim)' }}>
          <span style={{ color: 'var(--green)' }}>{searchResults.length}</span> resultado{searchResults.length !== 1 ? 's' : ''} para{' '}
          <span style={{ color: 'var(--yellow)' }}>"{searchQuery}"</span>
        </div>
      )}

      {loading ? (
        <p style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-dim)', fontSize: '0.85rem' }}>
          <span style={{ color: 'var(--green)' }}>▶</span> cargando productos...
        </p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
          {displayed.map(p => <ProductCard key={p.id} product={p} />)}
          {displayed.length === 0 && (
            <p style={{ gridColumn: '1/-1', fontFamily: 'var(--font-mono)', color: 'var(--text-dim)', fontSize: '0.85rem', padding: '2rem 0' }}>
              <span style={{ color: 'var(--red)' }}>✗</span> No se encontraron productos.
            </p>
          )}
        </div>
      )}
    </div>
  )
}

function ProductCard({ product: p }) {
  const icon = CATEGORY_ICONS[p.category] || '📦'
  return (
    <Link to={`/products/${p.id}`} style={{ textDecoration: 'none' }}>
      <div
        style={{
          background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)',
          padding: '1.1rem', cursor: 'pointer', height: '100%',
          display: 'flex', flexDirection: 'column', gap: '0.5rem',
          transition: 'border-color 0.15s, transform 0.15s, box-shadow 0.15s',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.borderColor = 'var(--border2)'
          e.currentTarget.style.transform = 'translateY(-2px)'
          e.currentTarget.style.boxShadow = '0 6px 24px rgba(0,0,0,0.5)'
        }}
        onMouseLeave={e => {
          e.currentTarget.style.borderColor = 'var(--border)'
          e.currentTarget.style.transform = 'none'
          e.currentTarget.style.boxShadow = 'none'
        }}
      >
        <div style={{
          background: 'var(--surface2)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius)', fontSize: '1.8rem', textAlign: 'center', padding: '0.85rem 0', marginBottom: '0.2rem',
        }}>
          {icon}
        </div>
        <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text)', lineHeight: 1.3 }}>{p.name}</div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--text-dim)', letterSpacing: '0.04em' }}>
          {p.category}
        </div>
        <div style={{ marginTop: 'auto', paddingTop: '0.6rem', borderTop: '1px solid var(--border)' }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '1rem', fontWeight: 700, color: 'var(--green)' }}>
            {Number(p.price).toFixed(2)} €
          </span>
        </div>
      </div>
    </Link>
  )
}
