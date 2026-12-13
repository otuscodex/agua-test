import { useEffect, useState } from 'react'
import type { UpdateStatus } from '../../main'
import type { Paths } from '../../main/workspace'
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
  const [paths, setPaths] = useState<Paths | null>(null)

  useEffect(() => {
    window.agua.getVersion().then(setVersion)
    window.agua.getPaths().then(setPaths)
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

        {paths && !paths.dataDir && (
          <section className="block block--setup">
            <h2>Primer paso: tu carpeta de datos</h2>
            <p>
              Agua Test guardará todo lo tuyo en una sola carpeta: la bandeja <code>inbox</code> para
              las facturas nuevas, una carpeta por año con los PDF y JSON de cada factura, y los
              ajustes de la app. Te propongo esta, pero puedes elegir otra:
            </p>
            <p className="path" title={paths.suggestedDataDir}>{paths.suggestedDataDir}</p>
            <div className="actions">
              <button onClick={() => window.agua.useSuggestedWorkspace().then(setPaths)}>
                Usar esta carpeta
              </button>
              <button className="link" onClick={() => window.agua.chooseWorkspace().then(setPaths)}>
                Elegir otra…
              </button>
            </div>
          </section>
        )}

        {paths?.dataDir && (
          <section className="block">
            <h2>Carpeta de datos</h2>
            <p className="path" title={paths.dataDir}>{paths.dataDir}</p>
            <div className="actions">
              <button className="secondary" onClick={() => window.agua.openPath('data')}>
                Abrir en el Explorador
              </button>
              <button className="link" onClick={() => window.agua.chooseWorkspace().then(setPaths)}>
                Cambiar…
              </button>
            </div>
          </section>
        )}

        {paths && (
          <section className="block">
            <h2>Instalación</h2>
            <p className="path" title={paths.installDir}>{paths.installDir}</p>
            <div className="actions">
              <button className="secondary" onClick={() => window.agua.openPath('install')}>
                Abrir en el Explorador
              </button>
            </div>
          </section>
        )}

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
