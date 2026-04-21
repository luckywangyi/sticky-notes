import React, { useState, useCallback, Component } from 'react'
import { Plus, Tag, ChevronLeft } from 'lucide-react'
import TitleBar from './components/TitleBar/TitleBar'
import Sidebar from './components/Sidebar/Sidebar'
import NoteCard from './components/NoteCard/NoteCard'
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

function AppContent() {
  const addNote = useNoteStore((s) => s.addNote)
  const sidebarOpen = useNoteStore((s) => s.sidebarOpen)
  const activeNoteId = useNoteStore((s) => s.activeNoteId)
  const setActiveNote = useNoteStore((s) => s.setActiveNote)
  const updateNote = useNoteStore((s) => s.updateNote)
  const filteredNotes = useFilteredNotes()

  const [tagInput, setTagInput] = useState('')
  const [showTagInput, setShowTagInput] = useState(false)

  const activeNote = filteredNotes.find((n) => n.id === activeNoteId)

  const handleAddTag = useCallback(() => {
    const t = tagInput.trim()
    if (t && activeNote && !activeNote.tags.includes(t)) {
      updateNote(activeNote.id, { tags: [...activeNote.tags, t] })
    }
    setTagInput('')
    setShowTagInput(false)
  }, [tagInput, activeNote, updateNote])

  return (
    <div className={styles.app}>
      <TitleBar />
      <div className={styles.body}>
        {sidebarOpen && <Sidebar />}

        {activeNote ? (
          <div className={styles.detail}>
            <div className={styles.detailHeader}>
              <button className={styles.backBtn} onClick={() => setActiveNote(null)}>
                <ChevronLeft size={16} strokeWidth={1} />
                <span>返回</span>
              </button>
              <div className={styles.detailTags}>
                {activeNote.tags.map((tag) => (
                  <span key={tag} className={styles.detailTag}>
                    #{tag}
                    <button
                      className={styles.removeTag}
                      onClick={() =>
                        updateNote(activeNote.id, {
                          tags: activeNote.tags.filter((t) => t !== tag)
                        })
                      }
                    >×</button>
                  </span>
                ))}
                {showTagInput ? (
                  <input
                    autoFocus
                    className={styles.tagInput}
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddTag()
                      if (e.key === 'Escape') setShowTagInput(false)
                    }}
                    onBlur={handleAddTag}
                    placeholder="标签"
                  />
                ) : (
                  <button className={styles.addTagBtn} onClick={() => setShowTagInput(true)}>
                    <Tag size={10} strokeWidth={1} />
                  </button>
                )}
              </div>
            </div>
            <NoteCard note={activeNote} expanded={true} onSelect={() => {}} />
          </div>
        ) : (
          <main className={styles.list}>
            {filteredNotes.length === 0 ? (
              <div className={styles.empty}>
                <p className={styles.emptyText}>还没有便签</p>
                <button className={styles.emptyBtn} onClick={() => addNote()}>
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
                    onSelect={() => setActiveNote(note.id)}
                  />
                ))}
              </div>
            )}
          </main>
        )}
      </div>
    </div>
  )
}

export default function App() {
  useNotePersistence()
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  )
}
