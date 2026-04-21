import React, { Component, useState, useEffect } from 'react'
import { Plus } from 'lucide-react'
import TitleBar from './components/TitleBar/TitleBar'
import Sidebar from './components/Sidebar/Sidebar'
import NoteCard from './components/NoteCard/NoteCard'
import NoteWindow from './components/NoteWindow/NoteWindow'
import Settings from './components/Settings/Settings'
import { useNoteStore } from './stores/noteStore'
import { useNotePersistence, useFilteredNotes } from './hooks/useNotes'
import { useAppTheme } from './hooks/useAppTheme'
import { StickyNote } from './types'
import styles from './App.module.css'

class ErrorBoundary extends Component<
  { children: React.ReactNode },
  { error: Error | null }
> {
  state = { error: null as Error | null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 24, color: '#c44', fontSize: 13, fontFamily: 'monospace', userSelect: 'text' }}>
          <h3>渲染出错</h3>
          <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all', marginTop: 8 }}>
            {this.state.error.message}{'\n\n'}{this.state.error.stack}
          </pre>
        </div>
      )
    }
    return this.props.children
  }
}

type WindowMode =
  | { type: 'main' }
  | { type: 'note'; noteId: string }
  | { type: 'standby' }

function getInitialMode(): WindowMode {
  const params = new URLSearchParams(window.location.search)
  const noteId = params.get('noteId')
  if (noteId) return { type: 'note', noteId }
  if (params.get('standby') === '1') return { type: 'standby' }
  return { type: 'main' }
}

function useWindowMode(): WindowMode {
  const [mode, setMode] = useState<WindowMode>(getInitialMode)
  const setNotes = useNoteStore((s) => s.setNotes)
  const setGroups = useNoteStore((s) => s.setGroups)

  useEffect(() => {
    if (mode.type !== 'standby') return
    const cleanup = window.api.note.onActivate(async (noteId) => {
      const notes = await window.api.store.get('notes')
      const groups = await window.api.store.get('groups')
      if (Array.isArray(notes)) setNotes(notes as StickyNote[])
      if (Array.isArray(groups)) setGroups(groups as string[])
      setMode({ type: 'note', noteId })
    })
    return cleanup
  }, [mode.type, setNotes, setGroups])

  return mode
}

function MainListContent() {
  const addNote = useNoteStore((s) => s.addNote)
  const sidebarOpen = useNoteStore((s) => s.sidebarOpen)
  const filteredNotes = useFilteredNotes()
  const [showSettings, setShowSettings] = useState(false)

  const handleOpenNote = (noteId: string) => {
    window.api.note.openWindow(noteId)
  }

  const handleAddNote = async () => {
    const note = addNote()
    const notes = useNoteStore.getState().notes
    await window.api.store.set('notes', notes)
    window.api.note.openWindow(note.id)
  }

  return (
    <div className={styles.app}>
      <TitleBar onOpenSettings={() => setShowSettings(true)} />
      <div className={styles.body}>
        <Sidebar visible={sidebarOpen} />
        <main className={styles.list}>
          {filteredNotes.length === 0 ? (
            <div className={styles.empty}>
              <p className={styles.emptyText}>还没有便签</p>
              <button className={styles.emptyBtn} onClick={handleAddNote}>
                <Plus size={14} strokeWidth={1} />
                新建便签
              </button>
            </div>
          ) : (
            <div className={styles.noteList}>
              {filteredNotes.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  expanded={false}
                  onSelect={() => handleOpenNote(note.id)}
                />
              ))}
            </div>
          )}
        </main>
      </div>
      {showSettings && <Settings onClose={() => setShowSettings(false)} />}
    </div>
  )
}

export default function App() {
  useNotePersistence()
  useAppTheme()
  const mode = useWindowMode()

  return (
    <ErrorBoundary>
      {mode.type === 'note' && <NoteWindow noteId={mode.noteId} />}
      {mode.type === 'main' && <MainListContent />}
      {mode.type === 'standby' && null}
    </ErrorBoundary>
  )
}
