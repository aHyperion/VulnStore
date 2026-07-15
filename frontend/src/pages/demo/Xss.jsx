import { useState } from 'react'
import VulnToggle from '../../components/VulnToggle'
import VulnPage from '../../components/VulnPage'

const PAYLOADS = [
  { label: 'Texto normal', value: 'Muy buen producto, lo recomiendo.' },
  { label: 'Alert básico', value: '<script>alert("XSS!")</script>' },
  { label: 'Robo de cookie', value: '<img src=x onerror="alert(\'Cookie: \'+document.cookie)">' },
  { label: 'Iframe externo', value: '<iframe src="https://example.com" width="300" height="200"></iframe>' },
]

export default function Xss() {
  const [content, setContent] = useState('')
  const [reviews, setReviews] = useState([])
  const [secure, setSecure] = useState(false)

  const addReview = () => {
    if (!content.trim()) return
    setReviews(prev => [...prev, { id: Date.now(), content, author: 'demo_user' }])
    setContent('')
  }

  const clear = () => setReviews([])

  return (
    <VulnPage
      title="XSS Almacenado"
      owasp="A05 — Inyección"
      color="#e67e22"
      description="Las reseñas de productos se guardan y se renderizan sin sanitizar. Cualquier usuario puede inyectar HTML o JavaScript que se ejecutará en el navegador de todos los visitantes que vean el producto."
      secure={secure}
      toggle={<VulnToggle vuln="XSS" onChange={setSecure} />}
      vulnCode={`// Frontend — renderiza HTML sin escapar
<p dangerouslySetInnerHTML={{ __html: review.content }} />`}
      safeCode={`// Frontend — escapa el contenido como texto plano
<p>{review.content}</p>

// Backend — sanitización con jsoup antes de guardar
String safe = Jsoup.clean(content, Safelist.none());`}
    >
      {/* Payloads */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.75rem' }}>
        {PAYLOADS.map(p => (
          <button key={p.label} onClick={() => setContent(p.value)} style={pillBtn}>{p.label}</button>
        ))}
      </div>

      {/* Input */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        <input value={content} onChange={e => setContent(e.target.value)}
          placeholder="Escribe una reseña (o usa un payload)..."
          style={{ flex: 1, padding: '0.6rem 0.8rem', background: '#1e1e2e', border: '1px solid #333', borderRadius: '6px', color: 'white', fontSize: '0.9rem' }} />
        <button onClick={addReview} style={{ ...btnStyle, background: '#e67e22' }}>Publicar</button>
        {reviews.length > 0 && <button onClick={clear} style={{ ...btnStyle, background: '#555' }}>Limpiar</button>}
      </div>

      {/* Reseñas renderizadas */}
      {reviews.length > 0 && (
        <div>
          <label style={labelStyle}>Reseñas publicadas (renderizado {secure ? 'seguro' : 'vulnerable'}):</label>
          <div style={{ border: '1px solid #222', borderRadius: '8px', overflow: 'hidden' }}>
            {reviews.map(r => (
              <div key={r.id} style={{ padding: '0.75rem 1rem', borderBottom: '1px solid #1a1a2a', background: '#0d0d14' }}>
                <strong style={{ color: '#888', fontSize: '0.8rem' }}>👤 {r.author}</strong>
                <div style={{ marginTop: '0.3rem', color: '#ddd' }}>
                  {secure
                    /* SEGURO: texto plano — el HTML no se interpreta */
                    ? <p style={{ margin: 0 }}>{r.content}</p>
                    /* VULNERABLE: el HTML se ejecuta */
                    : <p style={{ margin: 0 }} dangerouslySetInnerHTML={{ __html: r.content }} />
                  }
                </div>
                {!secure && r.content.includes('<') && (
                  <span style={{ fontSize: '0.7rem', color: '#e74c3c', marginTop: '0.25rem', display: 'block' }}>
                    ⚠ HTML renderizado sin sanitizar
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </VulnPage>
  )
}

const pillBtn = { background: '#1e1e2e', color: '#ccc', border: '1px solid #333', padding: '0.3rem 0.7rem', borderRadius: '999px', cursor: 'pointer', fontSize: '0.78rem' }
const btnStyle = { padding: '0.6rem 1.2rem', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }
const labelStyle = { display: 'block', color: '#888', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }
