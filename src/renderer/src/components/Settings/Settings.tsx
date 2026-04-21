import React from 'react'
import { X, Check } from 'lucide-react'
import { useNoteStore } from '../../stores/noteStore'
import { appThemes, appThemeList } from '../../styles/appThemes'
import styles from './Settings.module.css'

interface SettingsProps {
  onClose: () => void
}

export default function Settings({ onClose }: SettingsProps) {
  const currentTheme = useNoteStore((s) => s.appTheme)
  const setAppTheme = useNoteStore((s) => s.setAppTheme)

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.panel} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <span className={styles.title}>设置</span>
          <button className={styles.closeBtn} onClick={onClose}>
            <X size={14} strokeWidth={1.2} />
          </button>
        </div>

        <div className={styles.section}>
          <span className={styles.label}>外观风格</span>
          <div className={styles.themeGrid}>
            {appThemeList.map((id) => {
              const theme = appThemes[id]
              const active = currentTheme === id
              return (
                <button
                  key={id}
                  className={`${styles.themeCard} ${active ? styles.active : ''}`}
                  onClick={() => setAppTheme(id)}
                >
                  <div
                    className={styles.preview}
                    style={{ background: theme.preview }}
                  >
                    <div
                      className={styles.previewSurface}
                      style={{ background: theme.bgSurface }}
                    />
                    {active && (
                      <div className={styles.checkMark}>
                        <Check size={10} strokeWidth={2} />
                      </div>
                    )}
                  </div>
                  <span className={styles.themeName}>{theme.name}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
