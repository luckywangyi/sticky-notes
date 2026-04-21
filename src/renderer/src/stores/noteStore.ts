import { create } from 'zustand'
import { v4 as uuidv4 } from 'uuid'
import { StickyNote, MorandiColor, ViewMode, DailyTask, AppThemeId } from '../types'
import { morandiColorList } from '../styles/themes'

interface NoteState {
  notes: StickyNote[]
  groups: string[]
  activeNoteId: string | null
  activeGroup: string | null
  activeTag: string | null
  searchQuery: string
  viewMode: ViewMode
  sidebarOpen: boolean

  setNotes: (notes: StickyNote[]) => void
  setGroups: (groups: string[]) => void
  addNote: (group?: string) => StickyNote
  updateNote: (id: string, updates: Partial<StickyNote>) => void
  deleteNote: (id: string) => void
  duplicateNote: (id: string) => void
  togglePin: (id: string) => void
  setActiveNote: (id: string | null) => void
  setActiveGroup: (group: string | null) => void
  setActiveTag: (tag: string | null) => void
  setSearchQuery: (query: string) => void
  setViewMode: (mode: ViewMode) => void
  toggleSidebar: () => void
  addGroup: (name: string) => void
  deleteGroup: (name: string) => void
  addTagToNote: (noteId: string, tag: string) => void
  removeTagFromNote: (noteId: string, tag: string) => void
  deleteNotes: (ids: string[]) => void
  moveNotesToGroup: (ids: string[], group: string) => void

  dailyTasks: DailyTask[]
  setDailyTasks: (tasks: DailyTask[]) => void
  addTask: (text: string) => void
  toggleTask: (id: string) => void
  deleteTask: (id: string) => void
  editTask: (id: string, text: string) => void

  appTheme: AppThemeId
  setAppTheme: (theme: AppThemeId) => void
}

let colorIndex = 0
function nextColor(): MorandiColor {
  const color = morandiColorList[colorIndex % morandiColorList.length]
  colorIndex++
  return color
}

export const useNoteStore = create<NoteState>((set, get) => ({
  notes: [],
  groups: ['默认'],
  activeNoteId: null,
  activeGroup: null,
  activeTag: null,
  searchQuery: '',
  viewMode: 'grid',
  sidebarOpen: false,

  setNotes: (notes) => set({ notes }),
  setGroups: (groups) => set({ groups }),

  addNote: (group) => {
    const note: StickyNote = {
      id: uuidv4(),
      title: '',
      content: '',
      colorTheme: nextColor(),
      tags: [],
      group: group || get().activeGroup || '默认',
      pinned: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      position: {
        x: 80 + Math.random() * 200,
        y: 80 + Math.random() * 150
      },
      size: { width: 280, height: 320 }
    }
    set((state) => ({ notes: [note, ...state.notes], activeNoteId: note.id }))
    return note
  },

  updateNote: (id, updates) => {
    set((state) => ({
      notes: state.notes.map((n) =>
        n.id === id ? { ...n, ...updates, updatedAt: Date.now() } : n
      )
    }))
  },

  deleteNote: (id) => {
    set((state) => ({
      notes: state.notes.filter((n) => n.id !== id),
      activeNoteId: state.activeNoteId === id ? null : state.activeNoteId
    }))
  },

  duplicateNote: (id) => {
    const note = get().notes.find((n) => n.id === id)
    if (!note) return
    const dup: StickyNote = {
      ...note,
      id: uuidv4(),
      title: note.title ? `${note.title} (副本)` : '',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      position: { x: note.position.x + 30, y: note.position.y + 30 }
    }
    set((state) => ({ notes: [dup, ...state.notes] }))
  },

  togglePin: (id) => {
    set((state) => ({
      notes: state.notes.map((n) =>
        n.id === id ? { ...n, pinned: !n.pinned, updatedAt: Date.now() } : n
      )
    }))
  },

  setActiveNote: (id) => set({ activeNoteId: id }),
  setActiveGroup: (group) => set({ activeGroup: group, activeTag: null }),
  setActiveTag: (tag) => set({ activeTag: tag }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setViewMode: (mode) => set({ viewMode: mode }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  addGroup: (name) => {
    set((state) => {
      if (state.groups.includes(name)) return state
      return { groups: [...state.groups, name] }
    })
  },

  deleteGroup: (name) => {
    if (name === '默认') return
    set((state) => ({
      groups: state.groups.filter((g) => g !== name),
      notes: state.notes.map((n) =>
        n.group === name ? { ...n, group: '默认' } : n
      ),
      activeGroup: state.activeGroup === name ? null : state.activeGroup
    }))
  },

  addTagToNote: (noteId, tag) => {
    set((state) => ({
      notes: state.notes.map((n) =>
        n.id === noteId && !n.tags.includes(tag)
          ? { ...n, tags: [...n.tags, tag], updatedAt: Date.now() }
          : n
      )
    }))
  },

  removeTagFromNote: (noteId, tag) => {
    set((state) => ({
      notes: state.notes.map((n) =>
        n.id === noteId
          ? { ...n, tags: n.tags.filter((t) => t !== tag), updatedAt: Date.now() }
          : n
      )
    }))
  },

  deleteNotes: (ids) => {
    set((state) => ({
      notes: state.notes.filter((n) => !ids.includes(n.id)),
      activeNoteId:
        state.activeNoteId && ids.includes(state.activeNoteId)
          ? null
          : state.activeNoteId
    }))
  },

  moveNotesToGroup: (ids, group) => {
    set((state) => ({
      notes: state.notes.map((n) =>
        ids.includes(n.id) ? { ...n, group, updatedAt: Date.now() } : n
      )
    }))
  },

  dailyTasks: [],
  setDailyTasks: (tasks) => set({ dailyTasks: tasks }),

  addTask: (text) => {
    const today = new Date().toISOString().slice(0, 10)
    const task: DailyTask = { id: uuidv4(), text, done: false, date: today }
    set((state) => ({ dailyTasks: [...state.dailyTasks, task] }))
  },

  toggleTask: (id) => {
    set((state) => ({
      dailyTasks: state.dailyTasks.map((t) =>
        t.id === id ? { ...t, done: !t.done } : t
      )
    }))
  },

  deleteTask: (id) => {
    set((state) => ({
      dailyTasks: state.dailyTasks.filter((t) => t.id !== id)
    }))
  },

  editTask: (id, text) => {
    set((state) => ({
      dailyTasks: state.dailyTasks.map((t) =>
        t.id === id ? { ...t, text } : t
      )
    }))
  },

  appTheme: 'glass',
  setAppTheme: (theme) => set({ appTheme: theme })
}))
