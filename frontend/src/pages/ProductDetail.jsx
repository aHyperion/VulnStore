import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import api from '../api/client'

export default function ProductDetail() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [reviews, setReviews] = useState([])
  const [reviewForm, setReviewForm] = useState({ content: '', rating: 5 })
  const [added, setAdded] = useState(false)
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  useEffect(() => {
    api.get(`/products/${id}`).then(r => setProduct(r.data))
    api.get(`/products/${id}/reviews`).then(r => setReviews(r.data))
  }, [id])

  const addToCart = () => {
    const stored = JSON.parse(localStorage.getItem('cart') || '[]')
    const existing = stored.find(i => i.productId === product.id)
    if (existing) existing.quantity++
    else stored.push({ productId: product.id, name: product.name, price: product.price, quantity: 1 })
    localStorage.setItem('cart', JSON.stringify(stored))
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  const submitReview = async (e) => {
    e.preventDefault()
    if (!user) { alert('Debes iniciar sesión para dejar una reseña'); return }
    await api.post(`/products/${id}/reviews`, reviewForm)
    const r = await api.get(`/products/${id}/reviews`)
    setReviews(r.data)
    setReviewForm({ content: '', rating: 5 })
  }

  if (!product) return (
    <p style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-dim)', fontSize: '0.85rem' }}>
      <span style={{ color: 'var(--green)' }}>▶</span> cargando producto...
    </p>
  )

  return (
    <div style={{ maxWidth: 720 }}>
      {/* Product header */}
      <div className="card" style={{ padding: '1.5rem', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
          {/* Icon */}
          <div style={{
            background: 'var(--surface2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', fontSize: '2.5rem', padding: '1.25rem 1.5rem',
            flexShrink: 0,
          }}>
            📦
          </div>
          {/* Info */}
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--text-dim)', letterSpacing: '0.04em', marginBottom: '0.4rem' }}>
              {product.category}
            </div>
            <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '0.6rem' }}>{product.name}</h1>
            <p style={{ fontSize: '0.875rem', lineHeight: 1.6, marginBottom: '1.1rem' }}>{product.description}</p>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '1.5rem', fontWeight: 700, color: 'var(--green)' }}>
                {Number(product.price).toFixed(2)} €
              </span>
              <button
                onClick={addToCart}
                className="btn btn-green"
                style={{ padding: '0.6rem 1.4rem' }}
              >
                {added ? '✓ Añadido' : '+ Carrito'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 600 }}>Reseñas</h3>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-dim)' }}>
            ({reviews.length})
          </span>
        </div>

        {reviews.length === 0 && (
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text-dim)', marginBottom: '1rem' }}>
            — aún no hay reseñas
          </p>
        )}

        {reviews.map(r => (
          <div key={r.id} className="card" style={{ padding: '1rem', marginBottom: '0.6rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text)' }}>
                {r.user?.username}
              </span>
              <span style={{ color: '#d29922', fontSize: '0.85rem', letterSpacing: '1px' }}>
                {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
              </span>
            </div>
            {/* VULN A05: XSS almacenado — el contenido se renderiza como HTML sin escapar */}
            <p dangerouslySetInnerHTML={{ __html: r.content }} style={{ fontSize: '0.875rem', margin: 0, color: 'var(--text-muted)' }} />
          </div>
        ))}

        {/* Review form */}
        {user && (
          <div className="card" style={{ marginTop: '1rem', padding: '1.25rem' }}>
            <h4 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '1rem', color: 'var(--text-muted)' }}>
              Deja tu reseña
            </h4>
            <form onSubmit={submitReview} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div>
                <label style={labelStyle}>Puntuación</label>
                <select
                  value={reviewForm.rating}
                  onChange={e => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                  className="input"
                  style={{ background: 'var(--surface2)' }}
                >
                  {[5,4,3,2,1].map(n => (
                    <option key={n} value={n} style={{ background: 'var(--surface2)' }}>
                      {'★'.repeat(n)} {n} estrella{n !== 1 ? 's' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Reseña</label>
                <textarea
                  value={reviewForm.content}
                  onChange={e => setReviewForm({ ...reviewForm, content: e.target.value })}
                  placeholder="Escribe tu reseña..."
                  className="input"
                  style={{ minHeight: 90, resize: 'vertical' }}
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
                Publicar reseña
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}

const labelStyle = {
  display: 'block',
  fontSize: '0.72rem',
  fontWeight: 600,
  color: 'var(--text-muted)',
  letterSpacing: '0.04em',
  textTransform: 'uppercase',
  marginBottom: '0.35rem',
}
