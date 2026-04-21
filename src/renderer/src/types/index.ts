export type MorandiColor = 'rose' | 'sage' | 'slate' | 'linen' | 'blush'

export interface MorandiTheme {
  id: MorandiColor
  name: string
  bg: string
  bgSolid: string
  text: string
  accent: string
}

export interface StickyNote {
  id: string
  title: string
  content: string
  colorTheme: MorandiColor
  tags: string[]
  group: string
  pinned: boolean
  createdAt: number
  updatedAt: number
  position: { x: number; y: number }
  size: { width: number; height: number }
}

export type ViewMode = 'grid' | 'canvas'

export interface DailyTask {
  id: string
  text: string
  done: boolean
  date: string
}

export type AppThemeId = 'glass' | 'clean' | 'sand' | 'dark' | 'lavender'

export interface AppThemeVars {
  id: AppThemeId
  name: string
  preview: string
  bgApp: string
  bgSurface: string
  bgCardHover: string
  textPrimary: string
  textSecondary: string
  textTertiary: string
  glassBorder: string
  glassBlur: string
  scrollThumb: string
  scrollThumbHover: string
  sidebarBorder: string
}
