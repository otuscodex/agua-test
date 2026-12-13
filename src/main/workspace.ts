import { app, dialog, shell, ipcMain, BrowserWindow } from 'electron'
import { dirname, join } from 'node:path'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

// Subcarpetas que la app crea dentro de la carpeta de trabajo del usuario.
export const WORKSPACE_FOLDERS = ['inbox', 'archivo', 'datos'] as const

export interface Paths {
  installDir: string
  dataDir: string | null
}

interface Config {
  dataDir?: string
}

// La configuración local vive en %APPDATA%\Agua Test\config.json (nunca en el repo).
const configFile = (): string => join(app.getPath('userData'), 'config.json')

function readConfig(): Config {
  try {
    return JSON.parse(readFileSync(configFile(), 'utf8')) as Config
  } catch {
    return {}
  }
}

function writeConfig(config: Config): void {
  mkdirSync(dirname(configFile()), { recursive: true })
  writeFileSync(configFile(), JSON.stringify(config, null, 2), 'utf8')
}

// Carpeta real donde está instalada la app: por usuario (%LOCALAPPDATA%\Programs\Agua Test)
// o para todos (C:\Program Files\Agua Test). Se deduce del propio ejecutable.
function installDir(): string {
  return app.isPackaged ? dirname(app.getPath('exe')) : app.getAppPath()
}

function currentDataDir(): string | null {
  const dir = readConfig().dataDir
  return dir && existsSync(dir) ? dir : null
}

export function getPaths(): Paths {
  return { installDir: installDir(), dataDir: currentDataDir() }
}

function prepareWorkspace(dir: string): void {
  for (const folder of WORKSPACE_FOLDERS) {
    mkdirSync(join(dir, folder), { recursive: true })
  }
}

export function registerWorkspaceIpc(getWindow: () => BrowserWindow | null): void {
  ipcMain.handle('paths:get', () => getPaths())

  ipcMain.handle('workspace:choose', async () => {
    const win = getWindow()
    const options: Electron.OpenDialogOptions = {
      title: 'Elige la carpeta de trabajo de Agua Test',
      buttonLabel: 'Usar esta carpeta',
      properties: ['openDirectory', 'createDirectory']
    }
    const result = win
      ? await dialog.showOpenDialog(win, options)
      : await dialog.showOpenDialog(options)
    if (result.canceled || result.filePaths.length === 0) return getPaths()

    const dir = result.filePaths[0]
    prepareWorkspace(dir)
    writeConfig({ ...readConfig(), dataDir: dir })
    return getPaths()
  })

  // Solo abre las carpetas que la propia app conoce, nunca una ruta arbitraria.
  ipcMain.handle('paths:open', async (_e, which: 'install' | 'data') => {
    const { installDir: install, dataDir } = getPaths()
    const target = which === 'install' ? install : dataDir
    if (target) await shell.openPath(target)
  })
}
