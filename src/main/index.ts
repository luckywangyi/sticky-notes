import { app, BrowserWindow, ipcMain, shell, Tray, Menu, nativeImage } from 'electron'
import { join } from 'path'
import { is } from '@electron-toolkit/utils'
import Store from 'electron-store'

const store = new Store({
  name: 'sticky-notes-data',
  defaults: {
    notes: [],
    groups: ['默认'],
    dailyTasks: [],
    appTheme: 'glass'
  }
})

let mainWindow: BrowserWindow | null = null
let tray: Tray | null = null
let forceQuit = false
const noteWindows = new Map<string, BrowserWindow>()
let prewarmedWindow: BrowserWindow | null = null

function getTrayIcon(): nativeImage {
  const iconPath = join(__dirname, '../../resources/tray-icon.png')
  return nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 })
}

function createTray(): void {
  const icon = getTrayIcon()
  tray = new Tray(icon)
  tray.setToolTip('便签')

  const contextMenu = Menu.buildFromTemplate([
    {
      label: '显示窗口',
      click: () => {
        mainWindow?.show()
        mainWindow?.focus()
      }
    },
    { type: 'separator' },
    {
      label: '退出',
      click: () => {
        forceQuit = true
        if (prewarmedWindow && !prewarmedWindow.isDestroyed()) prewarmedWindow.destroy()
        prewarmedWindow = null
        for (const win of noteWindows.values()) win.destroy()
        noteWindows.clear()
        mainWindow?.destroy()
        app.quit()
      }
    }
  ])

  tray.setContextMenu(contextMenu)

  tray.on('click', () => {
    if (mainWindow) {
      if (mainWindow.isVisible()) {
        mainWindow.focus()
      } else {
        mainWindow.show()
        mainWindow.focus()
      }
    }
  })
}

const noteWindowOpts = (): Electron.BrowserWindowConstructorOptions => ({
  width: 320,
  height: 400,
  minWidth: 240,
  minHeight: 280,
  show: false,
  frame: false,
  resizable: true,
  transparent: true,
  hasShadow: true,
  webPreferences: {
    preload: join(__dirname, '../preload/index.js'),
    sandbox: false,
    contextIsolation: true,
    nodeIntegration: false
  }
})

function prewarmNoteWindow(): void {
  if (prewarmedWindow && !prewarmedWindow.isDestroyed()) return

  const win = new BrowserWindow(noteWindowOpts())

  win.webContents.on('console-message', (_e, level, message, line, sourceId) => {
    const tag = ['LOG', 'WARN', 'ERR'][level] || 'LOG'
    console.log(`[Note ${tag}] ${message} (${sourceId}:${line})`)
  })

  const query = '?standby=1'
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    win.loadURL(`${process.env['ELECTRON_RENDERER_URL']}${query}`)
  } else {
    win.loadFile(join(__dirname, '../renderer/index.html'), { search: query })
  }

  prewarmedWindow = win
}

function setupNoteWindowEvents(win: BrowserWindow, noteId: string): void {
  noteWindows.set(noteId, win)
  win.on('closed', () => {
    noteWindows.delete(noteId)
  })
}

function createNoteWindow(noteId: string): void {
  if (noteWindows.has(noteId)) {
    const existing = noteWindows.get(noteId)!
    existing.show()
    existing.focus()
    return
  }

  if (prewarmedWindow && !prewarmedWindow.isDestroyed()) {
    const win = prewarmedWindow
    prewarmedWindow = null

    setupNoteWindowEvents(win, noteId)
    win.webContents.send('activate-note', noteId)
    win.show()
    win.focus()

    setTimeout(() => prewarmNoteWindow(), 500)
    return
  }

  const win = new BrowserWindow(noteWindowOpts())
  setupNoteWindowEvents(win, noteId)

  win.on('ready-to-show', () => {
    win.show()
    win.focus()
  })

  win.webContents.on('console-message', (_e, level, message, line, sourceId) => {
    const tag = ['LOG', 'WARN', 'ERR'][level] || 'LOG'
    console.log(`[Note ${tag}] ${message} (${sourceId}:${line})`)
  })

  const query = `?noteId=${encodeURIComponent(noteId)}`
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    win.loadURL(`${process.env['ELECTRON_RENDERER_URL']}${query}`)
  } else {
    win.loadFile(join(__dirname, '../renderer/index.html'), { search: query })
  }
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 380,
    height: 540,
    minWidth: 300,
    minHeight: 360,
    show: false,
    frame: false,
    resizable: true,
    transparent: true,
    hasShadow: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
  })

  mainWindow.on('close', (e) => {
    if (!forceQuit) {
      e.preventDefault()
      mainWindow?.hide()
    }
  })

  mainWindow.webContents.on('console-message', (_e, level, message, line, sourceId) => {
    const tag = ['LOG', 'WARN', 'ERR'][level] || 'LOG'
    console.log(`[Renderer ${tag}] ${message} (${sourceId}:${line})`)
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(() => {
  ipcMain.handle('store:get', (_e, key: string) => store.get(key))
  ipcMain.handle('store:set', (e, key: string, value: unknown) => {
    store.set(key, value)
    const senderId = e.sender.id
    const allWindows = BrowserWindow.getAllWindows()
    for (const win of allWindows) {
      if (!win.isDestroyed() && win.webContents.id !== senderId) {
        win.webContents.send('store-changed', key, value)
      }
    }
  })
  ipcMain.handle('store:delete', (_e, key: string) => store.delete(key as any))

  ipcMain.handle('window:minimize', (e) => {
    BrowserWindow.fromWebContents(e.sender)?.minimize()
  })
  ipcMain.handle('window:maximize', (e) => {
    const win = BrowserWindow.fromWebContents(e.sender)
    if (win?.isMaximized()) win.unmaximize()
    else win?.maximize()
  })
  ipcMain.handle('window:close', (e) => {
    const win = BrowserWindow.fromWebContents(e.sender)
    if (win === mainWindow) {
      win?.hide()
    } else {
      win?.close()
    }
  })

  ipcMain.handle('note:open-window', (_e, noteId: string) => {
    createNoteWindow(noteId)
  })

  ipcMain.handle('window:toggle-always-on-top', (e) => {
    const win = BrowserWindow.fromWebContents(e.sender)
    if (win) {
      const next = !win.isAlwaysOnTop()
      win.setAlwaysOnTop(next)
      return next
    }
    return false
  })

  ipcMain.handle('window:is-always-on-top', (e) => {
    const win = BrowserWindow.fromWebContents(e.sender)
    return win?.isAlwaysOnTop() ?? false
  })

  createTray()
  createWindow()

  setTimeout(() => prewarmNoteWindow(), 2000)

  app.on('activate', () => {
    if (mainWindow) {
      mainWindow.show()
      mainWindow.focus()
    } else {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  // keep alive in tray
})
