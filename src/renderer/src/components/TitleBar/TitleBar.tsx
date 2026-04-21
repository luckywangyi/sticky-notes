import React from 'react'
import { Minus, X, Plus, Search, Menu } from 'lucide-react'
import { useNoteStore } from '../../stores/noteStore'
import styles from './TitleBar.module.css'

export default function TitleBar() {
  const toggleSidebar = useNoteStore((s) => s.toggleSidebar)
  const addNote = useNoteStore((s) => s.addNote)
  const searchQuery = useNoteStore((s) => s.searchQuery)
  const setSearchQuery = useNoteStore((s) => s.setSearchQuery)
  const sidebarOpen = useNoteStore((s) => s.sidebarOpen)

  const handleAddNote = () => {
    const note = addNote()
    window.api.note.openWindow(note.id)
  }

  return (
    <div className={styles.titlebar}>
      <div className={styles.left}>
        <button className={styles.iconBtn} onClick={toggleSidebar} title="菜单">
          <Menu size={14} strokeWidth={sidebarOpen ? 1.5 : 1} />
        </button>
      </div>

      <div className={styles.center}>
        <div className={styles.searchWrap}>
          <Search size={12} strokeWidth={1} className={styles.searchIcon} />
          <input
            className={styles.searchInput}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索..."
          />
        </div>
      </div>

      <div className={styles.right}>
        <button className={styles.iconBtn} onClick={handleAddNote} title="新建">
          <Plus size={15} strokeWidth={1.2} />
        </button>
        <button
          className={styles.winBtn}
          onClick={() => window.api.window.minimize()}
        >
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
  )
}
