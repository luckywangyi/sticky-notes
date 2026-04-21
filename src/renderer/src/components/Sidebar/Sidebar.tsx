import React, { useState } from 'react'
import { FolderOpen, Plus, Trash2, Hash, ChevronDown, ChevronRight } from 'lucide-react'
import { useNoteStore } from '../../stores/noteStore'
import DailyTasks from '../DailyTasks/DailyTasks'
import styles from './Sidebar.module.css'

const ICON = { size: 13, strokeWidth: 1 }

export default function Sidebar({ visible }: { visible: boolean }) {
  const groups = useNoteStore((s) => s.groups)
  const notes = useNoteStore((s) => s.notes)
  const activeGroup = useNoteStore((s) => s.activeGroup)
  const activeTag = useNoteStore((s) => s.activeTag)
  const setActiveGroup = useNoteStore((s) => s.setActiveGroup)
  const setActiveTag = useNoteStore((s) => s.setActiveTag)
  const addGroup = useNoteStore((s) => s.addGroup)
  const deleteGroup = useNoteStore((s) => s.deleteGroup)

  const [newGroupName, setNewGroupName] = useState('')
  const [addingGroup, setAddingGroup] = useState(false)
  const [groupsOpen, setGroupsOpen] = useState(true)
  const [tagsOpen, setTagsOpen] = useState(true)

  const allTags = Array.from(new Set(notes.flatMap((n) => n.tags))).sort()

  const handleAddGroup = () => {
    const name = newGroupName.trim()
    if (name) {
      addGroup(name)
      setNewGroupName('')
      setAddingGroup(false)
    }
  }

  return (
    <aside className={`${styles.sidebar} ${visible ? styles.open : styles.closed}`}>
      <DailyTasks />
      <div className={styles.scrollArea}>
      <div className={styles.section}>
        <button className={styles.sectionHead} onClick={() => setGroupsOpen(!groupsOpen)}>
          {groupsOpen ? <ChevronDown {...ICON} /> : <ChevronRight {...ICON} />}
          <span>分组</span>
          <button
            className={styles.addBtn}
            onClick={(e) => { e.stopPropagation(); setAddingGroup(true) }}
          >
            <Plus size={12} strokeWidth={1} />
          </button>
        </button>

        {groupsOpen && (
          <div className={styles.items}>
            <button
              className={`${styles.item} ${activeGroup === null ? styles.active : ''}`}
              onClick={() => setActiveGroup(null)}
            >
              <FolderOpen {...ICON} />
              <span>全部</span>
              <span className={styles.count}>{notes.length}</span>
            </button>
            {groups.map((g) => (
              <div key={g} className={styles.itemRow}>
                <button
                  className={`${styles.item} ${activeGroup === g ? styles.active : ''}`}
                  onClick={() => setActiveGroup(g)}
                >
                  <FolderOpen {...ICON} />
                  <span>{g}</span>
                  <span className={styles.count}>{notes.filter((n) => n.group === g).length}</span>
                </button>
                {g !== '默认' && (
                  <button className={styles.delBtn} onClick={() => deleteGroup(g)}>
                    <Trash2 size={11} strokeWidth={1} />
                  </button>
                )}
              </div>
            ))}
            {addingGroup && (
              <div className={styles.addInput}>
                <input
                  autoFocus
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddGroup()
                    if (e.key === 'Escape') setAddingGroup(false)
                  }}
                  onBlur={handleAddGroup}
                  placeholder="分组名称"
                />
              </div>
            )}
          </div>
        )}
      </div>

      {allTags.length > 0 && (
        <div className={styles.section}>
          <button className={styles.sectionHead} onClick={() => setTagsOpen(!tagsOpen)}>
            {tagsOpen ? <ChevronDown {...ICON} /> : <ChevronRight {...ICON} />}
            <span>标签</span>
          </button>
          {tagsOpen && (
            <div className={styles.items}>
              <button
                className={`${styles.item} ${activeTag === null ? styles.active : ''}`}
                onClick={() => setActiveTag(null)}
              >
                <Hash {...ICON} /><span>全部</span>
              </button>
              {allTags.map((tag) => (
                <button
                  key={tag}
                  className={`${styles.item} ${activeTag === tag ? styles.active : ''}`}
                  onClick={() => setActiveTag(tag)}
                >
                  <Hash {...ICON} />
                  <span>{tag}</span>
                  <span className={styles.count}>{notes.filter((n) => n.tags.includes(tag)).length}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      </div>
    </aside>
  )
}
