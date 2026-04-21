import React from 'react'
import { Search, X } from 'lucide-react'
import { useNoteStore } from '../../stores/noteStore'
import styles from './SearchBar.module.css'

export default function SearchBar() {
  const searchQuery = useNoteStore((s) => s.searchQuery)
  const setSearchQuery = useNoteStore((s) => s.setSearchQuery)

  return (
    <div className={styles.wrap}>
      <Search size={14} strokeWidth={1} className={styles.icon} />
      <input
        className={styles.input}
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="搜索便签..."
      />
      {searchQuery && (
        <button className={styles.clear} onClick={() => setSearchQuery('')}>
          <X size={12} strokeWidth={1.5} />
        </button>
      )}
    </div>
  )
}
