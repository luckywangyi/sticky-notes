import React, { useState, useCallback, useRef, useEffect } from 'react'
import { Plus, Trash2, Circle, CheckCircle2 } from 'lucide-react'
import { useNoteStore } from '../../stores/noteStore'
import styles from './DailyTasks.module.css'

export default function DailyTasks() {
  const dailyTasks = useNoteStore((s) => s.dailyTasks)
  const addTask = useNoteStore((s) => s.addTask)
  const toggleTask = useNoteStore((s) => s.toggleTask)
  const deleteTask = useNoteStore((s) => s.deleteTask)
  const editTask = useNoteStore((s) => s.editTask)

  const [adding, setAdding] = useState(false)
  const [newText, setNewText] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editText, setEditText] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const today = new Date().toISOString().slice(0, 10)
  const todayTasks = dailyTasks.filter((t) => t.date === today || (!t.done && t.date < today))

  useEffect(() => {
    if (adding && inputRef.current) inputRef.current.focus()
  }, [adding])

  const handleAdd = useCallback(() => {
    const text = newText.trim()
    if (text) addTask(text)
    setNewText('')
    setAdding(false)
  }, [newText, addTask])

  const handleStartEdit = useCallback((id: string, text: string) => {
    setEditingId(id)
    setEditText(text)
  }, [])

  const handleFinishEdit = useCallback(() => {
    if (editingId) {
      const text = editText.trim()
      if (text) editTask(editingId, text)
      else deleteTask(editingId)
    }
    setEditingId(null)
    setEditText('')
  }, [editingId, editText, editTask, deleteTask])

  const dateLabel = new Date().toLocaleDateString('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    weekday: 'short'
  })

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <span className={styles.title}>今日任务</span>
        <span className={styles.date}>{dateLabel}</span>
        <button
          className={styles.addBtn}
          onClick={() => setAdding(true)}
          title="添加任务"
        >
          <Plus size={12} strokeWidth={1.2} />
        </button>
      </div>

      <div className={styles.list}>
        {todayTasks.map((task) => (
          <div
            key={task.id}
            className={`${styles.item} ${task.done ? styles.done : ''}`}
          >
            <button
              className={styles.checkbox}
              onClick={() => toggleTask(task.id)}
            >
              {task.done ? (
                <CheckCircle2 size={14} strokeWidth={1.5} />
              ) : (
                <Circle size={14} strokeWidth={1} />
              )}
            </button>

            {editingId === task.id ? (
              <input
                autoFocus
                className={styles.editInput}
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleFinishEdit()
                  if (e.key === 'Escape') { setEditingId(null); setEditText('') }
                }}
                onBlur={handleFinishEdit}
              />
            ) : (
              <span
                className={styles.text}
                onDoubleClick={() => handleStartEdit(task.id, task.text)}
              >
                {task.text}
              </span>
            )}

            <button
              className={styles.deleteBtn}
              onClick={() => deleteTask(task.id)}
            >
              <Trash2 size={11} strokeWidth={1} />
            </button>
          </div>
        ))}

        {adding && (
          <div className={styles.item}>
            <span className={styles.checkbox}>
              <Circle size={14} strokeWidth={1} />
            </span>
            <input
              ref={inputRef}
              className={styles.editInput}
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAdd()
                if (e.key === 'Escape') { setAdding(false); setNewText('') }
              }}
              onBlur={handleAdd}
              placeholder="输入任务..."
            />
          </div>
        )}

        {todayTasks.length === 0 && !adding && (
          <div className={styles.empty}>暂无任务</div>
        )}
      </div>
    </div>
  )
}
