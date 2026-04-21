import { AppThemeId, AppThemeVars } from '../types'

export const appThemes: Record<AppThemeId, AppThemeVars> = {
  glass: {
    id: 'glass',
    name: '清透玻璃',
    preview: 'linear-gradient(135deg, rgba(255,255,255,0.45), rgba(220,216,212,0.5))',
    bgApp: 'rgba(221, 217, 212, 0.88)',
    bgSurface: 'rgba(255, 255, 255, 0.4)',
    bgCardHover: 'rgba(255, 255, 255, 0.12)',
    textPrimary: '#2c2c2e',
    textSecondary: '#555558',
    textTertiary: '#8e8e93',
    glassBorder: '1px solid rgba(255, 255, 255, 0.2)',
    glassBlur: 'blur(6px) saturate(120%)',
    scrollThumb: 'rgba(0, 0, 0, 0.12)',
    scrollThumbHover: 'rgba(0, 0, 0, 0.22)',
    sidebarBorder: '1px solid rgba(255, 255, 255, 0.2)'
  },

  clean: {
    id: 'clean',
    name: '纯净白',
    preview: 'linear-gradient(135deg, #ffffff, #f5f5f5)',
    bgApp: 'rgba(242, 242, 247, 0.92)',
    bgSurface: '#ffffff',
    bgCardHover: 'rgba(0, 0, 0, 0.03)',
    textPrimary: '#1c1c1e',
    textSecondary: '#48484a',
    textTertiary: '#8e8e93',
    glassBorder: '1px solid rgba(0, 0, 0, 0.05)',
    glassBlur: 'none',
    scrollThumb: 'rgba(0, 0, 0, 0.1)',
    scrollThumbHover: 'rgba(0, 0, 0, 0.18)',
    sidebarBorder: '1px solid rgba(0, 0, 0, 0.05)'
  },

  sand: {
    id: 'sand',
    name: '暖沙调',
    preview: 'linear-gradient(135deg, #ebe7e2, #ddd8d0)',
    bgApp: 'rgba(229, 225, 220, 0.9)',
    bgSurface: 'rgba(255, 255, 255, 0.45)',
    bgCardHover: 'rgba(0, 0, 0, 0.03)',
    textPrimary: '#2c2c2e',
    textSecondary: '#636366',
    textTertiary: '#8e8e93',
    glassBorder: '1px solid rgba(255, 255, 255, 0.18)',
    glassBlur: 'blur(8px) saturate(130%)',
    scrollThumb: 'rgba(0, 0, 0, 0.12)',
    scrollThumbHover: 'rgba(0, 0, 0, 0.2)',
    sidebarBorder: '1px solid rgba(255, 255, 255, 0.18)'
  },

  dark: {
    id: 'dark',
    name: '深色模式',
    preview: 'linear-gradient(135deg, #2c2c2e, #1c1c1e)',
    bgApp: 'rgba(28, 28, 30, 0.92)',
    bgSurface: 'rgba(255, 255, 255, 0.06)',
    bgCardHover: 'rgba(255, 255, 255, 0.04)',
    textPrimary: '#f2f2f7',
    textSecondary: '#aeaeb2',
    textTertiary: '#636366',
    glassBorder: '1px solid rgba(255, 255, 255, 0.08)',
    glassBlur: 'blur(6px) saturate(120%)',
    scrollThumb: 'rgba(255, 255, 255, 0.1)',
    scrollThumbHover: 'rgba(255, 255, 255, 0.2)',
    sidebarBorder: '1px solid rgba(255, 255, 255, 0.06)'
  },

  lavender: {
    id: 'lavender',
    name: '柔雾紫',
    preview: 'linear-gradient(135deg, #e8e0f0, #d8d0e8)',
    bgApp: 'rgba(224, 217, 234, 0.88)',
    bgSurface: 'rgba(255, 255, 255, 0.38)',
    bgCardHover: 'rgba(255, 255, 255, 0.1)',
    textPrimary: '#2a2535',
    textSecondary: '#5c5568',
    textTertiary: '#8a8295',
    glassBorder: '1px solid rgba(255, 255, 255, 0.22)',
    glassBlur: 'blur(6px) saturate(120%)',
    scrollThumb: 'rgba(0, 0, 0, 0.1)',
    scrollThumbHover: 'rgba(0, 0, 0, 0.18)',
    sidebarBorder: '1px solid rgba(255, 255, 255, 0.22)'
  }
}

export const appThemeList: AppThemeId[] = ['glass', 'clean', 'sand', 'dark', 'lavender']
