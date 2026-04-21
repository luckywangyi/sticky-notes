import { contextBridge, ipcRenderer } from 'electron'

const api = {
  store: {
    get: (key: string) => ipcRenderer.invoke('store:get', key),
    set: (key: string, value: unknown) => ipcRenderer.invoke('store:set', key, value),
    delete: (key: string) => ipcRenderer.invoke('store:delete', key)
  },
  window: {
    minimize: () => ipcRenderer.invoke('window:minimize'),
    maximize: () => ipcRenderer.invoke('window:maximize'),
    close: () => ipcRenderer.invoke('window:close'),
    toggleAlwaysOnTop: () => ipcRenderer.invoke('window:toggle-always-on-top') as Promise<boolean>,
    isAlwaysOnTop: () => ipcRenderer.invoke('window:is-always-on-top') as Promise<boolean>
  },
  note: {
    openWindow: (noteId: string) => ipcRenderer.invoke('note:open-window', noteId)
  }
}

contextBridge.exposeInMainWorld('api', api)
