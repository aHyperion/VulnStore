import { useState, useEffect } from 'react'
import api from '../api/client'

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [cart] = useState(JSON.parse(localStorage.getItem('cart') || '[]'))
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  useEffect(() => {
    if (user) {
      // VULN A01: el userId se pasa como parámetro controlado por el cliente
      api.get(`/orders?userId=${user.userId}`).then(r => setOrders(r.data))
    }
  }, [])

  const placeOrder = async () => {
    if (cart.length === 0) { alert('El carrito está vacío'); return }
    const items = cart.map(i => ({ productId: i.productId, quantity: i.quantity }))
    await api.post('/orders', { items })
    localStorage.removeItem('cart')
    const r = await api.get(`/orders?userId=${user.userId}`)
    setOrders(r.data)
    alert('Pedido realizado con éxito')
  }

  const cartTotal = cart.reduce((s, i) => s + i.price * i.quantity, 0)

  return (
    <div style={{ maxWidth: 720 }}>
      {/* Header */}
      <div style={{ marginBottom: '1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--green)' }}>~/vulnstore</span>
          <span style={{ color: 'var(--text-dim)', fontSize: '0.7rem' }}>$</span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-muted)' }}>GET /orders?userId={user?.userId}</span>
        </div>
        <h2 style={{ fontSize: '1.35rem', fontWeight: 700, letterSpacing: '-0.3px' }}>Mis pedidos</h2>
      </div>

      {/* Cart */}
      {cart.length > 0 && (
        <div className="card" style={{ marginBottom: '1.5rem', borderColor: 'rgba(63,185,80,0.3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--green)', display: 'inline-block' }} />
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Carrito</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginBottom: '1rem' }}>
            {cart.map((item, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                <span style={{ color: 'var(--text)' }}>{item.name} <span style={{ color: 'var(--text-dim)' }}>× {item.quantity}</span></span>
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>{(item.price * item.quantity).toFixed(2)} €</span>
              </div>
            ))}
          </div>
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--green)', fontSize: '1.1rem' }}>
              {cartTotal.toFixed(2)} €
            </span>
            <button onClick={placeOrder} className="btn btn-green">
              Confirmar pedido →
            </button>
          </div>
        </div>
      )}

      {/* Orders list */}
      {orders.length === 0 ? (
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text-dim)' }}>
          — no hay pedidos todavía
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {orders.map(order => (
            <div key={order.id} className="card" style={{ padding: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.6rem' }}>
                <div>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text)' }}>
                    #{order.id}
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-dim)', marginLeft: '0.75rem' }}>
                    {new Date(order.createdAt).toLocaleDateString('es-ES')}
                  </span>
                </div>
                <span style={{
                  fontFamily: 'var(--font-mono)', fontSize: '0.7rem', fontWeight: 600,
                  background: 'var(--green-dim)', color: 'var(--green)',
                  border: '1px solid rgba(63,185,80,0.3)', borderRadius: 'var(--radius)',
                  padding: '2px 8px',
                }}>
                  {order.status}
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', marginBottom: '0.6rem' }}>
                {order.items?.map(item => (
                  <div key={item.id} style={{ fontSize: '0.825rem', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between' }}>
                    <span>{item.product?.name} × {item.quantity}</span>
                    <span style={{ fontFamily: 'var(--font-mono)' }}>{Number(item.price).toFixed(2)} €</span>
                  </div>
                ))}
              </div>
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.5rem', display: 'flex', justifyContent: 'flex-end' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--green)', fontSize: '0.95rem' }}>
                  {Number(order.total).toFixed(2)} €
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
