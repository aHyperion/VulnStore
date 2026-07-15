import { useState } from 'react'
import api from '../../api/client'
import VulnToggle from '../../components/VulnToggle'
import VulnPage from '../../components/VulnPage'

const PAYLOADS = [
  { label: 'Búsqueda normal', value: 'laptop' },
  { label: "Error-based  ( ' )", value: "'" },
  { label: 'Bypass  (OR 1=1)', value: "' OR '1'='1" },
  { label: 'UNION — extraer usuarios', value: "' UNION SELECT id,username,email,password,role,NULL,NULL FROM users--" },
]

export default function SqlInjection() {
  const [query, setQuery] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [secure, setSecure] = useState(false)

  const run = async (q = query) => {
    if (!q.trim()) return
    setLoading(true)
    setResult(null)
    try {
      const r = await api.get(`/demo/sqli/search?q=${encodeURIComponent(q)}`)
      setResult(r.data)
    } catch (e) {
      setResult({ error: e.response?.data?.message || e.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <VulnPage
      title="SQL Injection"
      owasp="A05 — Inyección"
      color="#e74c3c"
      description="El buscador de productos concatena el input del usuario directamente en la consulta SQL, sin parametrizar. Un atacante puede alterar la lógica de la consulta para extraer datos arbitrarios de cualquier tabla de la base de datos."
      secure={secure}
      toggle={<VulnToggle vuln="SQLI" onChange={setSecure} />}
      vulnCode={`String sql = "SELECT * FROM products WHERE name ILIKE '%"
         + query + "%'";  // ← input concatenado directamente
jdbcTemplate.queryForList(sql);`}
      safeCode={`String sql = "SELECT * FROM products WHERE name ILIKE ?";
String param = "%" + query + "%";
jdbcTemplate.queryForList(sql, param);  // ← parámetro vinculado`}
    >
      {/* Payloads de ejemplo */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.75rem' }}>
        {PAYLOADS.map(p => (
          <button key={p.label} onClick={() => { setQuery(p.value); run(p.value) }}
            style={pillBtn}>
            {p.label}
          </button>
        ))}
      </div>

      {/* Input */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        <input value={query} onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && run()}
          placeholder="Buscar producto (o prueba los payloads)..."
          style={inputStyle} />
        <button onClick={() => run()} style={btnStyle}>Buscar</button>
      </div>

      {/* Resultado */}
      {loading && <p style={{ color: '#aaa' }}>Ejecutando...</p>}
      {result && (
        <div>
          {result.sql && (
            <div style={{ marginBottom: '0.75rem' }}>
              <label style={labelStyle}>SQL generada:</label>
              <pre style={codeStyle}>{result.sql}</pre>
            </div>
          )}
          {result.error && (
            <div style={{ ...codeStyle, background: '#2a0f0f', borderColor: '#e74c3c', color: '#ff6b6b' }}>
              ❌ Error de BD: {result.error}
            </div>
          )}
          {result.results !== undefined && (
            <div>
              <label style={labelStyle}>Resultados ({result.results.length} filas):</label>
              <pre style={codeStyle}>{JSON.stringify(result.results, null, 2)}</pre>
            </div>
          )}
        </div>
      )}
    </VulnPage>
  )
}

const pillBtn = { background: '#1e1e2e', color: '#ccc', border: '1px solid #333', padding: '0.3rem 0.7rem', borderRadius: '999px', cursor: 'pointer', fontSize: '0.78rem' }
const inputStyle = { flex: 1, padding: '0.6rem 0.8rem', background: '#1e1e2e', border: '1px solid #333', borderRadius: '6px', color: 'white', fontSize: '0.9rem' }
const btnStyle = { padding: '0.6rem 1.2rem', background: '#e74c3c', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }
const labelStyle = { display: 'block', color: '#888', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.3rem' }
const codeStyle = { background: '#0d0d14', border: '1px solid #222', borderRadius: '6px', padding: '0.75rem 1rem', color: '#a8ff78', fontSize: '0.82rem', overflowX: 'auto', whiteSpace: 'pre-wrap', wordBreak: 'break-all' }
