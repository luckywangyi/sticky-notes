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
