import { useEffect, useRef, useCallback } from 'react'
import { useNoteStore } from '../stores/noteStore'
import { StickyNote } from '../types'

export function useNotePersistence() {
  const notes = useNoteStore((s) => s.notes)
  const groups = useNoteStore((s) => s.groups)
  const setNotes = useNoteStore((s) => s.setNotes)
  const setGroups = useNoteStore((s) => s.setGroups)
  const initialized = useRef(false)

  useEffect(() => {
    async function load() {
      try {
        const savedNotes = (await window.api.store.get('notes')) as StickyNote[] | undefined
        const savedGroups = (await window.api.store.get('groups')) as string[] | undefined
        if (savedNotes && Array.isArray(savedNotes)) setNotes(savedNotes)
        if (savedGroups && Array.isArray(savedGroups)) setGroups(savedGroups)
      } catch {
        /* first launch, no data */
      }
      initialized.current = true
    }
    load()
  }, [setNotes, setGroups])

  useEffect(() => {
    if (!initialized.current) return
    window.api.store.set('notes', notes)
  }, [notes])

  useEffect(() => {
    if (!initialized.current) return
    window.api.store.set('groups', groups)
  }, [groups])
}

export function useFilteredNotes() {
  const notes = useNoteStore((s) => s.notes)
  const activeGroup = useNoteStore((s) => s.activeGroup)
  const activeTag = useNoteStore((s) => s.activeTag)
  const searchQuery = useNoteStore((s) => s.searchQuery)

  let filtered = notes

  if (activeGroup) {
    filtered = filtered.filter((n) => n.group === activeGroup)
  }
  if (activeTag) {
    filtered = filtered.filter((n) => n.tags.includes(activeTag))
  }
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase()
    filtered = filtered.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.tags.some((t) => t.toLowerCase().includes(q))
    )
  }

  return filtered.sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
    return b.updatedAt - a.updatedAt
  })
}

export function useDebounce<T extends (...args: never[]) => void>(
  fn: T,
  delay: number
): T {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  return useCallback(
    ((...args: Parameters<T>) => {
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => fn(...args), delay)
    }) as T,
    [fn, delay]
  )
}
