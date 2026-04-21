import { MorandiTheme, MorandiColor } from '../types'

export const morandiThemes: Record<MorandiColor, MorandiTheme> = {
  rose: {
    id: 'rose',
    name: '雾灰玫瑰',
    bg: 'rgba(198, 178, 175, 0.75)',
    bgSolid: '#c6b2af',
    text: '#3e3332',
    accent: '#8a7572'
  },
  sage: {
    id: 'sage',
    name: '烟青绿',
    bg: 'rgba(172, 192, 183, 0.75)',
    bgSolid: '#acc0b7',
    text: '#2f3e38',
    accent: '#6b8578'
  },
  slate: {
    id: 'slate',
    name: '暮光蓝灰',
    bg: 'rgba(175, 183, 198, 0.75)',
    bgSolid: '#afb7c6',
    text: '#303540',
    accent: '#6e7789'
  },
  linen: {
    id: 'linen',
    name: '亚麻米',
    bg: 'rgba(205, 197, 182, 0.75)',
    bgSolid: '#cdc5b6',
    text: '#3e3a30',
    accent: '#8a8370'
  },
  blush: {
    id: 'blush',
    name: '淡藕粉',
    bg: 'rgba(208, 188, 192, 0.75)',
    bgSolid: '#d0bcc0',
    text: '#3e3335',
    accent: '#8a7478'
  }
}

export const morandiColorList: MorandiColor[] = ['rose', 'sage', 'slate', 'linen', 'blush']
