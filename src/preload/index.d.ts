declare global {
  interface Window {
    api: {
      store: {
        get: (key: string) => Promise<unknown>
        set: (key: string, value: unknown) => Promise<void>
        delete: (key: string) => Promise<void>
        onChanged: (callback: (key: string, value: unknown) => void) => () => void
      }
      window: {
        minimize: () => Promise<void>
        maximize: () => Promise<void>
        close: () => Promise<void>
        toggleAlwaysOnTop: () => Promise<boolean>
        isAlwaysOnTop: () => Promise<boolean>
      }
      note: {
        openWindow: (noteId: string) => Promise<void>
        onActivate: (callback: (noteId: string) => void) => () => void
      }
    }
  }
}

export {}
