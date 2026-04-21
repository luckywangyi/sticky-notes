import React, { useCallback, useRef, useState, useEffect } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import { Pin, Trash2, Copy, Pin as PinIcon } from 'lucide-react'
import Toolbar from './Toolbar'
import { useNoteStore } from '../../stores/noteStore'
import { StickyNote, MorandiColor } from '../../types'
import { morandiThemes } from '../../styles/themes'
import styles from './NoteCard.module.css'
import editorStyles from '../Editor/Editor.module.css'

interface NoteCardProps {
  note: StickyNote
  expanded: boolean
  onSelect: () => void
}

export default function NoteCard({ note, expanded, onSelect }: NoteCardProps) {
  const updateNote = useNoteStore((s) => s.updateNote)
  const deleteNote = useNoteStore((s) => s.deleteNote)
  const duplicateNote = useNoteStore((s) => s.duplicateNote)
  const togglePin = useNoteStore((s) => s.togglePin)

  const [hovered, setHovered] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const theme = morandiThemes[note.colorTheme]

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
    content: note.content || '',
    editable: expanded,
    onUpdate: ({ editor: ed }) => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
      debounceRef.current = setTimeout(() => {
        updateNote(note.id, { content: ed.getHTML() })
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
    (c: MorandiColor) => updateNote(note.id, { colorTheme: c }),
    [note.id, updateNote]
  )

  const handleTitleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      updateNote(note.id, { title: e.target.value })
    },
    [note.id, updateNote]
  )

  const preview = note.content
    ? note.content.replace(/<[^>]*>/g, '').slice(0, 80)
    : ''

  const [ctxMenu, setCtxMenu] = useState<{ x: number; y: number } | null>(null)

  useEffect(() => {
    if (!ctxMenu) return
    const close = () => setCtxMenu(null)
    window.addEventListener('click', close)
    window.addEventListener('contextmenu', close)
    return () => {
      window.removeEventListener('click', close)
      window.removeEventListener('contextmenu', close)
    }
  }, [ctxMenu])

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setCtxMenu({ x: e.clientX, y: e.clientY })
  }, [])

  const handleDelete = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    deleteNote(note.id)
  }, [note.id, deleteNote])

  if (!expanded) {
    return (
      <>
        <div
          className={styles.compact}
          style={{ background: theme.bg.replace('0.75)', '0.18)') }}
          onClick={onSelect}
          onContextMenu={handleContextMenu}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          <div className={styles.compactInner}>
            {note.pinned && <Pin size={10} strokeWidth={1.5} className={styles.compactPin} />}
            <div className={styles.compactTitle}>
              {note.title || '无标题'}
            </div>
            <div className={styles.compactTime}>
              {new Date(note.updatedAt).toLocaleString('zh-CN', {
                month: 'numeric',
                day: 'numeric'
              })}
            </div>
            <button
              className={`${styles.compactActionBtn} ${styles.compactActionDanger}`}
              onClick={handleDelete}
              title="删除"
            >
              <Trash2 size={13} strokeWidth={1.2} />
            </button>
          </div>
          {preview && (
            <div className={styles.compactPreview}>{preview}</div>
          )}
          {note.tags.length > 0 && (
            <div className={styles.compactTags}>
              {note.tags.map((t) => (
                <span key={t} className={styles.compactTag}>#{t}</span>
              ))}
            </div>
          )}
        </div>
        {ctxMenu && (
          <div
            className={styles.contextMenu}
            style={{ left: ctxMenu.x, top: ctxMenu.y }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className={styles.contextMenuItem}
              onClick={() => { togglePin(note.id); setCtxMenu(null) }}
            >
              <PinIcon size={13} strokeWidth={1} />
              {note.pinned ? '取消置顶' : '置顶'}
            </button>
            <button
              className={styles.contextMenuItem}
              onClick={() => { duplicateNote(note.id); setCtxMenu(null) }}
            >
              <Copy size={13} strokeWidth={1} />
              复制便签
            </button>
            <div className={styles.contextMenuDivider} />
            <button
              className={`${styles.contextMenuItem} ${styles.contextMenuDanger}`}
              onClick={() => { deleteNote(note.id); setCtxMenu(null) }}
            >
              <Trash2 size={13} strokeWidth={1} />
              删除
            </button>
          </div>
        )}
      </>
    )
  }

  return (
    <div
      className={styles.expanded}
      style={{ background: theme.bg, color: theme.text }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className={`${styles.toolbarWrap} ${hovered ? styles.toolbarVisible : ''}`}>
        <Toolbar
          pinned={note.pinned}
          colorTheme={note.colorTheme}
          onTogglePin={() => togglePin(note.id)}
          onDelete={() => deleteNote(note.id)}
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

      {note.tags.length > 0 && (
        <div className={styles.tags}>
          {note.tags.map((tag) => (
            <span key={tag} className={styles.tag}>{tag}</span>
          ))}
        </div>
      )}
    </div>
  )
}
