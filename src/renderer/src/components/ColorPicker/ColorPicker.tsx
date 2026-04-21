import React from 'react'
import { MorandiColor } from '../../types'
import { morandiThemes, morandiColorList } from '../../styles/themes'
import styles from './ColorPicker.module.css'

interface ColorPickerProps {
  current: MorandiColor
  onChange: (color: MorandiColor) => void
}

export default function ColorPicker({ current, onChange }: ColorPickerProps) {
  return (
    <div className={styles.picker}>
      {morandiColorList.map((c) => {
        const theme = morandiThemes[c]
        return (
          <button
            key={c}
            className={`${styles.dot} ${c === current ? styles.active : ''}`}
            style={{ background: theme.bgSolid }}
            onClick={(e) => {
              e.stopPropagation()
              onChange(c)
            }}
            title={theme.name}
          />
        )
      })}
    </div>
  )
}
