import React, { Component } from 'react'
import { Plus } from 'lucide-react'
import TitleBar from './components/TitleBar/TitleBar'
import Sidebar from './components/Sidebar/Sidebar'
import NoteCard from './components/NoteCard/NoteCard'
import NoteWindow from './components/NoteWindow/NoteWindow'
import { useNoteStore } from './stores/noteStore'
import { useNotePersistence, useFilteredNotes } from './hooks/useNotes'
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

function getNoteIdFromURL(): string | null {
  const params = new URLSearchParams(window.location.search)
  return params.get('noteId')
}

function MainListContent() {
  const addNote = useNoteStore((s) => s.addNote)
  const sidebarOpen = useNoteStore((s) => s.sidebarOpen)
  const filteredNotes = useFilteredNotes()

  const handleOpenNote = (noteId: string) => {
    window.api.note.openWindow(noteId)
  }

  const handleAddNote = () => {
    const note = addNote()
    window.api.note.openWindow(note.id)
  }

  return (
    <div className={styles.app}>
      <TitleBar />
      <div className={styles.body}>
        {sidebarOpen && <Sidebar />}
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
    </div>
  )
}

export default function App() {
  useNotePersistence()

  const noteId = getNoteIdFromURL()

  return (
    <ErrorBoundary>
      {noteId ? <NoteWindow noteId={noteId} /> : <MainListContent />}
    </ErrorBoundary>
  )
}
