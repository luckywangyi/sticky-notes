import { contextBridge, ipcRenderer } from 'electron'

const api = {
  store: {
    get: (key: string) => ipcRenderer.invoke('store:get', key),
    set: (key: string, value: unknown) => ipcRenderer.invoke('store:set', key, value),
    delete: (key: string) => ipcRenderer.invoke('store:delete', key),
    onChanged: (callback: (key: string, value: unknown) => void) => {
      const handler = (_event: Electron.IpcRendererEvent, key: string, value: unknown) =>
        callback(key, value)
      ipcRenderer.on('store-changed', handler)
      return () => ipcRenderer.removeListener('store-changed', handler)
    }
  },
  window: {
    minimize: () => ipcRenderer.invoke('window:minimize'),
    maximize: () => ipcRenderer.invoke('window:maximize'),
    close: () => ipcRenderer.invoke('window:close'),
    toggleAlwaysOnTop: () => ipcRenderer.invoke('window:toggle-always-on-top') as Promise<boolean>,
    isAlwaysOnTop: () => ipcRenderer.invoke('window:is-always-on-top') as Promise<boolean>
  },
  note: {
    openWindow: (noteId: string) => ipcRenderer.invoke('note:open-window', noteId),
    onActivate: (callback: (noteId: string) => void) => {
      const handler = (_event: Electron.IpcRendererEvent, noteId: string) => callback(noteId)
      ipcRenderer.on('activate-note', handler)
      return () => ipcRenderer.removeListener('activate-note', handler)
    }
  }
}

contextBridge.exposeInMainWorld('api', api)
