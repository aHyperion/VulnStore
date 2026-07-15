import { useState } from 'react'
import api from '../../api/client'
import VulnToggle from '../../components/VulnToggle'
import VulnPage from '../../components/VulnPage'

const PASSWORDS = ['admin123', 'password', '123456', 'qwerty', 'letmein']

export default function Crypto() {
  const [password, setPassword] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [secure, setSecure] = useState(false)

  const hash = async (pwd = password) => {
    if (!pwd) return
    setLoading(true)
    setResult(null)
    try {
      const r = await api.post('/demo/crypto/hash', { password: pwd })
      setResult(r.data)
    } finally {
      setLoading(false)
    }
  }

  return (
    <VulnPage
      title="Fallos Criptográficos"
      owasp="A04 — Cryptographic Failures"
      color="#2980b9"
      description="Las contraseñas se almacenan con MD5, un algoritmo diseñado para velocidad, no para seguridad. MD5 es crackeable en segundos con herramientas como hashcat usando diccionarios comunes, sin necesidad de descifrar nada."
      secure={secure}
      toggle={<VulnToggle vuln="CRYPTO" onChange={setSecure} />}
      vulnCode={`// MD5 sin salt — crackeable con diccionario en segundos
MessageDigest md = MessageDigest.getInstance("MD5");
String hash = hex(md.digest(password.getBytes()));
user.setPassword(hash);`}
      safeCode={`// bcrypt con cost=12 — diseñado para ser lento a propósito
BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);
user.setPassword(encoder.encode(password));
// Incluye salt aleatorio — cada hash es único aunque la contraseña sea igual`}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.75rem' }}>
        {PASSWORDS.map(p => (
          <button key={p} onClick={() => { setPassword(p); hash(p) }}
            style={pillBtn}>{p}</button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        <input value={password} onChange={e => setPassword(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && hash()}
          type="text" placeholder="Introduce una contraseña..."
          style={{ flex: 1, padding: '0.6rem 0.8rem', background: '#1e1e2e', border: '1px solid #333', borderRadius: '6px', color: 'white', fontSize: '0.9rem' }} />
        <button onClick={() => hash()}
          style={{ padding: '0.6rem 1.2rem', background: '#2980b9', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}>
          Hashear
        </button>
      </div>

      {loading && <p style={{ color: '#aaa' }}>Calculando...</p>}
      {result && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <InfoRow label="Algoritmo" value={result.algorithm}
            danger={!result.secure} />
          <InfoRow label="Hash resultante" value={result.hash}
            mono danger={!result.secure} />
          <InfoRow label="¿Crackeable con diccionario?" value={result.crackable ? 'SÍ ⚠' : 'NO ✓'}
            danger={result.crackable} />
          <InfoRow label="Nota" value={result.note} />

          {!result.secure && (
            <div style={{ background: '#1a0808', border: '1px solid #c0392b', borderRadius: '6px', padding: '0.75rem 1rem', fontSize: '0.82rem', color: '#ff8a80' }}>
              <strong>Comando hashcat:</strong>
              <pre style={{ margin: '0.4rem 0 0', color: '#ffb3b3' }}>
                {`echo "${result.hash}" > hash.txt\nhashcat -m 0 -a 0 hash.txt rockyou.txt`}
              </pre>
            </div>
          )}
        </div>
      )}
    </VulnPage>
  )
}

function InfoRow({ label, value, mono, danger }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
      <span style={{ color: '#666', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', minWidth: '180px', paddingTop: '2px' }}>{label}</span>
      <span style={{ color: danger ? '#ff6b6b' : '#a8e6cf', fontFamily: mono ? 'monospace' : 'inherit', fontSize: mono ? '0.82rem' : '0.9rem', wordBreak: 'break-all' }}>{String(value)}</span>
    </div>
  )
}

const pillBtn = { background: '#1e1e2e', color: '#ccc', border: '1px solid #333', padding: '0.3rem 0.7rem', borderRadius: '999px', cursor: 'pointer', fontSize: '0.78rem' }
