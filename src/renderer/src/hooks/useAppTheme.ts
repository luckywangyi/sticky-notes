import { useEffect } from 'react'
import { useNoteStore } from '../stores/noteStore'
import { appThemes } from '../styles/appThemes'

export function useAppTheme() {
  const themeId = useNoteStore((s) => s.appTheme)

  useEffect(() => {
    const theme = appThemes[themeId]
    if (!theme) return

    const root = document.documentElement
    root.style.setProperty('--bg-app', theme.bgApp)
    root.style.setProperty('--bg-surface', theme.bgSurface)
    root.style.setProperty('--bg-card-hover', theme.bgCardHover)
    root.style.setProperty('--text-primary', theme.textPrimary)
    root.style.setProperty('--text-secondary', theme.textSecondary)
    root.style.setProperty('--text-tertiary', theme.textTertiary)
    root.style.setProperty('--glass-border', theme.glassBorder)
    root.style.setProperty('--glass-blur', theme.glassBlur)

    document.body.style.color = theme.textPrimary

    root.dataset.theme = themeId
  }, [themeId])
}
