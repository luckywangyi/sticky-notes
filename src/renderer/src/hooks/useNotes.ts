import { useEffect, useRef, useCallback } from 'react'
import { useNoteStore } from '../stores/noteStore'
import { StickyNote, DailyTask, AppThemeId } from '../types'

const fromRemote = { current: false }

export function useNotePersistence() {
  const notes = useNoteStore((s) => s.notes)
  const groups = useNoteStore((s) => s.groups)
  const dailyTasks = useNoteStore((s) => s.dailyTasks)
  const appTheme = useNoteStore((s) => s.appTheme)
  const setNotes = useNoteStore((s) => s.setNotes)
  const setGroups = useNoteStore((s) => s.setGroups)
  const setDailyTasks = useNoteStore((s) => s.setDailyTasks)
  const setAppTheme = useNoteStore((s) => s.setAppTheme)
  const initialized = useRef(false)

  useEffect(() => {
    async function load() {
      try {
        const savedNotes = (await window.api.store.get('notes')) as StickyNote[] | undefined
        const savedGroups = (await window.api.store.get('groups')) as string[] | undefined
        const savedTasks = (await window.api.store.get('dailyTasks')) as DailyTask[] | undefined
        const savedTheme = (await window.api.store.get('appTheme')) as AppThemeId | undefined
        if (savedNotes && Array.isArray(savedNotes)) setNotes(savedNotes)
        if (savedGroups && Array.isArray(savedGroups)) setGroups(savedGroups)
        if (savedTasks && Array.isArray(savedTasks)) setDailyTasks(savedTasks)
        if (savedTheme) setAppTheme(savedTheme)
      } catch {
        /* first launch, no data */
      }
      initialized.current = true
    }
    load()
  }, [setNotes, setGroups, setDailyTasks, setAppTheme])

  useEffect(() => {
    if (!initialized.current) return
    if (fromRemote.current) {
      fromRemote.current = false
      return
    }
    window.api.store.set('notes', notes)
  }, [notes])

  useEffect(() => {
    if (!initialized.current) return
    if (fromRemote.current) {
      fromRemote.current = false
      return
    }
    window.api.store.set('groups', groups)
  }, [groups])

  useEffect(() => {
    if (!initialized.current) return
    if (fromRemote.current) {
      fromRemote.current = false
      return
    }
    window.api.store.set('dailyTasks', dailyTasks)
  }, [dailyTasks])

  useEffect(() => {
    if (!initialized.current) return
    if (fromRemote.current) {
      fromRemote.current = false
      return
    }
    window.api.store.set('appTheme', appTheme)
  }, [appTheme])

  useEffect(() => {
    const cleanup = window.api.store.onChanged((key, value) => {
      fromRemote.current = true
      if (key === 'notes' && Array.isArray(value)) {
        setNotes(value as StickyNote[])
      } else if (key === 'groups' && Array.isArray(value)) {
        setGroups(value as string[])
      } else if (key === 'dailyTasks' && Array.isArray(value)) {
        setDailyTasks(value as DailyTask[])
      } else if (key === 'appTheme' && typeof value === 'string') {
        setAppTheme(value as AppThemeId)
      }
    })
    return cleanup
  }, [setNotes, setGroups, setDailyTasks, setAppTheme])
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
