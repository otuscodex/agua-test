import { app, BrowserWindow, ipcMain } from 'electron'
import { join } from 'node:path'
import { autoUpdater } from 'electron-updater'

export type UpdateStatus =
  | { state: 'idle' }
  | { state: 'dev' }
  | { state: 'checking' }
  | { state: 'none' }
  | { state: 'available'; version: string }
  | { state: 'downloading'; percent: number }
  | { state: 'ready'; version: string }
  | { state: 'error'; message: string }

let mainWindow: BrowserWindow | null = null
let lastStatus: UpdateStatus = { state: 'idle' }

function sendStatus(status: UpdateStatus): void {
  lastStatus = status
  mainWindow?.webContents.send('update:status', status)
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 640,
    title: 'Agua Test',
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  })

  if (process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

function setupAutoUpdater(): void {
  if (!app.isPackaged) {
    sendStatus({ state: 'dev' })
    return
  }

  autoUpdater.autoDownload = true
  autoUpdater.autoInstallOnAppQuit = true

  autoUpdater.on('checking-for-update', () => sendStatus({ state: 'checking' }))
  autoUpdater.on('update-not-available', () => sendStatus({ state: 'none' }))
  autoUpdater.on('update-available', (info) =>
    sendStatus({ state: 'available', version: info.version })
  )
  autoUpdater.on('download-progress', (p) =>
    sendStatus({ state: 'downloading', percent: Math.round(p.percent) })
  )
  autoUpdater.on('update-downloaded', (info) =>
    sendStatus({ state: 'ready', version: info.version })
  )
  autoUpdater.on('error', (err) =>
    sendStatus({ state: 'error', message: err?.message ?? String(err) })
  )

  const check = (): void => {
    autoUpdater.checkForUpdates().catch((err) =>
      sendStatus({ state: 'error', message: String(err) })
    )
  }

  check()
  // Vuelve a comprobar cada hora mientras la app esté abierta.
  setInterval(check, 60 * 60 * 1000)
}

ipcMain.handle('app:version', () => app.getVersion())
ipcMain.handle('update:get-status', () => lastStatus)
ipcMain.handle('update:check', async () => {
  if (!app.isPackaged) return
  await autoUpdater.checkForUpdates()
})
ipcMain.handle('update:install', () => {
  autoUpdater.quitAndInstall()
})

const gotLock = app.requestSingleInstanceLock()
if (!gotLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore()
      mainWindow.focus()
    }
  })

  app.whenReady().then(() => {
    createWindow()
    mainWindow?.webContents.once('did-finish-load', setupAutoUpdater)
  })

  app.on('window-all-closed', () => {
    app.quit()
  })
}
