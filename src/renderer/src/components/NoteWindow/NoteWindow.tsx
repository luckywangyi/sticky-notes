import React, { useState, useCallback, useRef, useEffect } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import { Minus, X, Pin, Tag } from 'lucide-react'
import Toolbar from '../NoteCard/Toolbar'
import { useNoteStore } from '../../stores/noteStore'
import { useNotePersistence } from '../../hooks/useNotes'
import { MorandiColor } from '../../types'
import { morandiThemes } from '../../styles/themes'
import styles from './NoteWindow.module.css'
import editorStyles from '../Editor/Editor.module.css'

interface NoteWindowProps {
  noteId: string
}

export default function NoteWindow({ noteId }: NoteWindowProps) {
  useNotePersistence()

  const note = useNoteStore((s) => s.notes.find((n) => n.id === noteId))
  const updateNote = useNoteStore((s) => s.updateNote)
  const deleteNote = useNoteStore((s) => s.deleteNote)
  const duplicateNote = useNoteStore((s) => s.duplicateNote)
  const togglePin = useNoteStore((s) => s.togglePin)

  const [hovered, setHovered] = useState(false)
  const [alwaysOnTop, setAlwaysOnTop] = useState(false)
  const [tagInput, setTagInput] = useState('')
  const [showTagInput, setShowTagInput] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    window.api.window.isAlwaysOnTop().then(setAlwaysOnTop)
  }, [])

  const theme = note ? morandiThemes[note.colorTheme] : morandiThemes.rose

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        codeBlock: { HTMLAttributes: { class: editorStyles.codeBlock } }
      }),
      Placeholder.configure({
        placeholder: '写点什么...',
        emptyEditorClass: editorStyles.isEmpty
      })
    ],
    content: note?.content || '',
    editable: true,
    onUpdate: ({ editor: ed }) => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
      debounceRef.current = setTimeout(() => {
        updateNote(noteId, { content: ed.getHTML() })
      }, 500)
    },
    editorProps: {
      attributes: {
        class: editorStyles.prose,
        spellcheck: 'false'
      }
    }
  })

  const handleColorChange = useCallback(
    (c: MorandiColor) => updateNote(noteId, { colorTheme: c }),
    [noteId, updateNote]
  )

  const handleTitleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      updateNote(noteId, { title: e.target.value })
    },
    [noteId, updateNote]
  )

  const handleToggleTop = useCallback(async () => {
    const next = await window.api.window.toggleAlwaysOnTop()
    setAlwaysOnTop(next)
  }, [])

  const handleAddTag = useCallback(() => {
    const t = tagInput.trim()
    if (t && note && !note.tags.includes(t)) {
      updateNote(noteId, { tags: [...note.tags, t] })
    }
    setTagInput('')
    setShowTagInput(false)
  }, [tagInput, note, noteId, updateNote])

  if (!note) {
    return (
      <div className={styles.window} style={{ background: theme.bg }}>
        <div className={styles.titlebar}>
          <div className={styles.titlebarDrag} />
          <button className={styles.winBtn} onClick={() => window.api.window.close()}>
            <X size={11} strokeWidth={1.5} />
          </button>
        </div>
        <div className={styles.empty}>便签已被删除</div>
      </div>
    )
  }

  return (
    <div
      className={styles.window}
      style={{ background: theme.bg, color: theme.text }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className={styles.titlebar}>
        <div className={styles.titlebarDrag} />
        <div className={styles.titlebarBtns}>
          <button
            className={`${styles.pinBtn} ${alwaysOnTop ? styles.pinActive : ''}`}
            onClick={handleToggleTop}
            title={alwaysOnTop ? '取消置顶' : '始终置顶'}
          >
            <Pin size={12} strokeWidth={alwaysOnTop ? 2 : 1} />
          </button>
          <button className={styles.winBtn} onClick={() => window.api.window.minimize()}>
            <Minus size={11} strokeWidth={1} />
          </button>
          <button
            className={`${styles.winBtn} ${styles.closeBtn}`}
            onClick={() => window.api.window.close()}
          >
            <X size={11} strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <div className={`${styles.toolbarWrap} ${hovered ? styles.toolbarVisible : ''}`}>
        <Toolbar
          pinned={note.pinned}
          colorTheme={note.colorTheme}
          onTogglePin={() => togglePin(note.id)}
          onDelete={() => {
            deleteNote(note.id)
            window.api.window.close()
          }}
          onDuplicate={() => duplicateNote(note.id)}
          onColorChange={handleColorChange}
          editor={editor}
        />
      </div>

      <div className={styles.titleWrap}>
        <input
          className={styles.titleInput}
          value={note.title}
          onChange={handleTitleChange}
          placeholder="标题"
          style={{ color: theme.text }}
        />
      </div>

      <div className={styles.editorWrap} style={{ color: theme.text }}>
        <EditorContent editor={editor} />
      </div>

      <div className={styles.footer}>
        <div className={styles.tags}>
          {note.tags.map((tag) => (
            <span key={tag} className={styles.tag}>
              #{tag}
              <button
                className={styles.removeTag}
                onClick={() =>
                  updateNote(noteId, { tags: note.tags.filter((t) => t !== tag) })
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
    </div>
  )
}
