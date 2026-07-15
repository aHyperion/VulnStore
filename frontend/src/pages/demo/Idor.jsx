import { useState } from 'react'
import api from '../../api/client'
import VulnToggle from '../../components/VulnToggle'
import VulnPage from '../../components/VulnPage'

export default function Idor() {
  const [orderId, setOrderId] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [secure, setSecure] = useState(false)
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  const fetchOrder = async () => {
    if (!orderId) return
    setLoading(true)
    setResult(null)
    try {
      const r = await api.get(`/demo/idor/orders/${orderId}`)
      setResult(r.data)
    } catch (e) {
      setResult({ error: e.response?.data?.message || 'Error de red' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <VulnPage
      title="IDOR — Control de Acceso Incorrecto"
      owasp="A01 — Broken Access Control"
      color="#9b59b6"
      description="El endpoint /api/orders/{id} devuelve cualquier pedido sin comprobar si pertenece al usuario autenticado. Cualquier usuario puede acceder a los pedidos de otros clientes simplemente conociendo o adivinando el ID del pedido."
      secure={secure}
      toggle={<VulnToggle vuln="IDOR" onChange={setSecure} />}
      vulnCode={`// OrderController.java — sin comprobación de propiedad
@GetMapping("/{orderId}")
public Order getOrder(@PathVariable Long orderId) {
    return orderRepository.findById(orderId).get(); // ← sin verificar owner
}`}
      safeCode={`// Comprobación de propiedad antes de devolver el recurso
String owner = order.getUser().getUsername();
if (!auth.getName().equals(owner)) {
    throw new ResponseStatusException(HttpStatus.FORBIDDEN);
}`}
    >
      {!user && (
        <p style={{ color: '#f0a500', marginBottom: '1rem' }}>
          ⚠ Debes <a href="/login" style={{ color: '#f0a500' }}>iniciar sesión</a> para probar esta demo (el fallo requiere un token válido).
        </p>
      )}

      {user && (
        <>
          <p style={{ color: '#888', fontSize: '0.85rem', marginBottom: '0.75rem' }}>
            Sesión activa: <strong style={{ color: '#ddd' }}>{user.username}</strong> (userId={user.userId}).
            Intenta acceder al pedido de otro usuario cambiando el ID.
          </p>

          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
            {[1,2,3,4,5].map(n => (
              <button key={n} onClick={() => { setOrderId(String(n)); }}
                style={{ background: '#1e1e2e', color: '#ccc', border: '1px solid #333', padding: '0.4rem 0.8rem', borderRadius: '6px', cursor: 'pointer' }}>
                Pedido #{n}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
            <input value={orderId} onChange={e => setOrderId(e.target.value)} type="number" min="1"
              placeholder="ID de pedido..."
              style={{ flex: 1, padding: '0.6rem 0.8rem', background: '#1e1e2e', border: '1px solid #333', borderRadius: '6px', color: 'white', fontSize: '0.9rem' }} />
            <button onClick={fetchOrder}
              style={{ padding: '0.6rem 1.2rem', background: '#9b59b6', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}>
              Acceder
            </button>
          </div>

          {loading && <p style={{ color: '#aaa' }}>Consultando...</p>}
          {result && (
            <div>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem', alignItems: 'center' }}>
                {result.accessGranted === true && <span style={{ background: '#c0392b', color: 'white', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem' }}>⚠ ACCESO CONCEDIDO</span>}
                {result.accessGranted === false && <span style={{ background: '#27ae60', color: 'white', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem' }}>✓ ACCESO DENEGADO</span>}
              </div>
              <pre style={{ background: '#0d0d14', border: '1px solid #222', borderRadius: '6px', padding: '0.75rem 1rem', color: '#a78bfa', fontSize: '0.82rem', whiteSpace: 'pre-wrap' }}>
                {JSON.stringify(result, null, 2)}
              </pre>
            </div>
          )}
        </>
      )}
    </VulnPage>
  )
}
