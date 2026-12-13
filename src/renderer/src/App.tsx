import { useEffect, useState } from 'react'
import type { UpdateStatus } from '../../main'
import logo from './assets/logo.svg'

function describe(status: UpdateStatus): string {
  switch (status.state) {
    case 'idle':
      return 'Preparando la comprobación de actualizaciones…'
    case 'dev':
      return 'Modo desarrollo: las actualizaciones automáticas están desactivadas.'
    case 'checking':
      return 'Buscando actualizaciones…'
    case 'none':
      return 'Tienes la última versión.'
    case 'available':
      return `Hay una nueva versión (${status.version}). Descargando…`
    case 'downloading':
      return `Descargando actualización… ${status.percent}%`
    case 'ready':
      return `La versión ${status.version} está lista para instalarse.`
    case 'error':
      return 'No se pudo comprobar si hay actualizaciones. Lo volveré a intentar más tarde.'
  }
}

export default function App() {
  const [version, setVersion] = useState<string>('…')
  const [status, setStatus] = useState<UpdateStatus>({ state: 'idle' })

  useEffect(() => {
    window.agua.getVersion().then(setVersion)
    window.agua.getUpdateStatus().then((s) => setStatus(s as UpdateStatus))
    return window.agua.onUpdateStatus((s) => setStatus(s as UpdateStatus))
  }, [])

  const busy = status.state === 'checking' || status.state === 'downloading' || status.state === 'available'

  return (
    <main className="app">
      <div className="card">
        <img className="logo" src={logo} alt="" width={72} height={72} />
        <h1>Agua Test</h1>
        <p className="version">Versión {version}</p>

        <section className={`update update--${status.state}`}>
          <p>{describe(status)}</p>
          {status.state === 'ready' ? (
            <button onClick={() => window.agua.installUpdate()}>Reiniciar y actualizar</button>
          ) : (
            <button
              className="secondary"
              disabled={busy || status.state === 'dev'}
              onClick={() => window.agua.checkForUpdates()}
            >
              Buscar actualizaciones
            </button>
          )}
        </section>
      </div>
    </main>
  )
}
