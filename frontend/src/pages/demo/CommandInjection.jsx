import { useState } from 'react'
import api from '../../api/client'
import VulnToggle from '../../components/VulnToggle'
import VulnPage from '../../components/VulnPage'

const PAYLOADS = [
  { label: 'Filtro normal', value: 'ERROR' },
  { label: 'Listar archivos', value: '; ls -la' },
  { label: '/etc/passwd', value: '; cat /etc/passwd' },
  { label: 'Variables de entorno', value: '; env' },
  { label: 'Whoami', value: '| whoami' },
]

export default function CommandInjection() {
  const [filter, setFilter] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [secure, setSecure] = useState(false)

  const run = async (f = filter) => {
    setLoading(true)
    setResult(null)
    try {
      const r = await api.get(`/demo/cmdi/logs?filter=${encodeURIComponent(f)}`)
      setResult(r.data)
    } catch (e) {
      setResult({ error: e.response?.data?.message || e.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <VulnPage
      title="Inyección de Comandos"
      owasp="A05 — Inyección"
      color="#c0392b"
      description="El visor de logs del panel de administración pasa el filtro de búsqueda directamente al shell del sistema operativo. Un atacante con acceso al panel puede ejecutar cualquier comando en el servidor concatenándolo con ; o |."
      secure={secure}
      toggle={<VulnToggle vuln="CMDI" onChange={setSecure} />}
      vulnCode={`// AdminController.java
String command = "grep " + filter + " logs/vulnstore.log";
Process proc = Runtime.getRuntime().exec(
    new String[]{"sh", "-c", command}  // ← shell interpreta el input`}
      safeCode={`// Validación estricta: solo caracteres alfanuméricos
if (!filter.matches("[a-zA-Z0-9 _.-]*")) {
    throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
        "Filtro inválido");
}
// Alternativa: pasar args como array sin invocar shell
new String[]{"grep", "-F", filter, "logs/vulnstore.log"}`}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.75rem' }}>
        {PAYLOADS.map(p => (
          <button key={p.label} onClick={() => { setFilter(p.value); run(p.value) }}
            style={pillBtn}>{p.label}</button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        <input value={filter} onChange={e => setFilter(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && run()}
          placeholder="Filtro de logs (ej: ERROR, o un payload)..."
          style={{ flex: 1, padding: '0.6rem 0.8rem', background: '#1e1e2e', border: '1px solid #333', borderRadius: '6px', color: 'white', fontSize: '0.9rem' }} />
        <button onClick={() => run()}
          style={{ padding: '0.6rem 1.2rem', background: '#c0392b', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}>
          Ejecutar
        </button>
      </div>

      {loading && <p style={{ color: '#aaa' }}>Ejecutando en el servidor...</p>}
      {result && (
        <div>
          <div style={{ marginBottom: '0.5rem' }}>
            <label style={labelStyle}>Comando ejecutado en el servidor:</label>
            <pre style={{ ...codeStyle, color: '#ffd700' }}>{result.command}</pre>
          </div>
          {result.error && (
            <div style={{ ...codeStyle, color: '#ff6b6b', borderColor: '#c0392b' }}>
              ⚠ {result.error}
            </div>
          )}
          {result.stdout && (
            <div>
              <label style={labelStyle}>Salida (stdout):</label>
              <pre style={codeStyle}>{result.stdout}</pre>
            </div>
          )}
          {result.stderr && (
            <div>
              <label style={{ ...labelStyle, color: '#e74c3c' }}>Stderr:</label>
              <pre style={{ ...codeStyle, color: '#ff8a80' }}>{result.stderr}</pre>
            </div>
          )}
        </div>
      )}
    </VulnPage>
  )
}

const pillBtn = { background: '#1e1e2e', color: '#ccc', border: '1px solid #333', padding: '0.3rem 0.7rem', borderRadius: '999px', cursor: 'pointer', fontSize: '0.78rem' }
const labelStyle = { display: 'block', color: '#888', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.3rem' }
const codeStyle = { background: '#0d0d14', border: '1px solid #222', borderRadius: '6px', padding: '0.75rem 1rem', color: '#a8ff78', fontSize: '0.82rem', overflowX: 'auto', whiteSpace: 'pre-wrap', wordBreak: 'break-all', margin: '0 0 0.75rem' }
