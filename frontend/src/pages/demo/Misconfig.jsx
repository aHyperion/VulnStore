import { useState, useEffect } from 'react'
import api from '../../api/client'
import VulnToggle from '../../components/VulnToggle'
import VulnPage from '../../components/VulnPage'

export default function Misconfig() {
  const [status, setStatus] = useState(null)
  const [envData, setEnvData] = useState(null)
  const [secure, setSecure] = useState(false)

  const fetchStatus = async () => {
    const r = await api.get('/demo/misconfig/actuator-status')
    setStatus(r.data)
    setEnvData(null)
  }

  useEffect(() => { fetchStatus() }, [])

  const handleToggle = (isSecure) => {
    setSecure(isSecure)
    fetchStatus()
  }

  const fetchEnv = async () => {
    try {
      const r = await api.get('http://localhost:8080/actuator/env')
      setEnvData(r.data)
    } catch (e) {
      setEnvData({ error: 'No accesible (modo seguro activo o error de red)' })
    }
  }

  return (
    <VulnPage
      title="Configuración de Seguridad Incorrecta"
      owasp="A02 — Security Misconfiguration"
      color="#16a085"
      description="Spring Boot Actuator expone endpoints de gestión que revelan información crítica: variables de entorno (incluyendo contraseñas y secrets), configuración interna, beans cargados, mapeo de rutas y volcados de memoria. Sin autenticación."
      secure={secure}
      toggle={<VulnToggle vuln="MISCONFIG" onChange={handleToggle} />}
      vulnCode={`# application.properties — versión vulnerable
management.endpoints.web.exposure.include=*
management.endpoint.health.show-details=always
management.endpoint.env.enabled=true
management.security.enabled=false`}
      safeCode={`# Solo exponer /health, ocultar detalles, requerir auth
management.endpoints.web.exposure.include=health
management.endpoint.health.show-details=never
# Proteger con Spring Security:
.requestMatchers("/actuator/**").hasRole("ADMIN")`}
    >
      {status && (
        <div>
          <div style={{ marginBottom: '1rem' }}>
            <label style={labelStyle}>Endpoints actuator accesibles actualmente:</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {status.exposedEndpoints.map(ep => (
                <a key={ep} href={`http://localhost:8080${ep}`} target="_blank" rel="noreferrer"
                  style={{
                    display: 'inline-block', padding: '0.3rem 0.7rem', borderRadius: '4px',
                    background: secure ? '#0f2a1a' : '#2a0f0f',
                    border: `1px solid ${secure ? '#27ae60' : '#c0392b'}`,
                    color: secure ? '#2ecc71' : '#e74c3c',
                    fontSize: '0.78rem', fontFamily: 'monospace', textDecoration: 'none',
                  }}>
                  {ep}
                </a>
              ))}
            </div>
            <p style={{ color: '#777', fontSize: '0.8rem', marginTop: '0.5rem' }}>{status.note}</p>
          </div>

          {!secure && (
            <div>
              <button onClick={fetchEnv}
                style={{ padding: '0.5rem 1rem', background: '#c0392b', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', marginBottom: '0.75rem' }}>
                ⚠ Leer /actuator/env (expone secrets)
              </button>
              {envData && (
                <pre style={{ background: '#0d0d14', border: '1px solid #333', borderRadius: '6px', padding: '0.75rem', color: '#ffa07a', fontSize: '0.78rem', maxHeight: '300px', overflow: 'auto', whiteSpace: 'pre-wrap' }}>
                  {JSON.stringify(envData, null, 2)}
                </pre>
              )}
            </div>
          )}
        </div>
      )}
    </VulnPage>
  )
}

const labelStyle = { display: 'block', color: '#888', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }
