import React, { useState } from 'react'
import {
  Pin, PinOff, Trash2, Copy, Palette,
  Bold, Italic, List, ListOrdered, Code, Quote, Heading2
} from 'lucide-react'
import ColorPicker from '../ColorPicker/ColorPicker'
import { MorandiColor } from '../../types'
import styles from './NoteCard.module.css'

const ICON = { size: 15, strokeWidth: 1 }

interface ToolbarProps {
  pinned: boolean
  colorTheme: MorandiColor
  onTogglePin: () => void
  onDelete: () => void
  onDuplicate: () => void
  onColorChange: (c: MorandiColor) => void
  editor?: { chain: () => any; isActive: (name: string, attrs?: any) => boolean } | null
}

export default function Toolbar({
  pinned,
  colorTheme,
  onTogglePin,
  onDelete,
  onDuplicate,
  onColorChange,
  editor
}: ToolbarProps) {
  const [showColors, setShowColors] = useState(false)

  return (
    <div className={styles.toolbar}>
      <div className={styles.toolbarLeft}>
        {editor && (
          <>
            <button
              className={`${styles.toolBtn} ${editor.isActive('bold') ? styles.toolBtnActive : ''}`}
              onClick={() => editor.chain().focus().toggleBold().run()}
              title="粗体"
            >
              <Bold {...ICON} />
            </button>
            <button
              className={`${styles.toolBtn} ${editor.isActive('italic') ? styles.toolBtnActive : ''}`}
              onClick={() => editor.chain().focus().toggleItalic().run()}
              title="斜体"
            >
              <Italic {...ICON} />
            </button>
            <button
              className={`${styles.toolBtn} ${editor.isActive('heading', { level: 2 }) ? styles.toolBtnActive : ''}`}
              onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
              title="标题"
            >
              <Heading2 {...ICON} />
            </button>
            <button
              className={`${styles.toolBtn} ${editor.isActive('bulletList') ? styles.toolBtnActive : ''}`}
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              title="无序列表"
            >
              <List {...ICON} />
            </button>
            <button
              className={`${styles.toolBtn} ${editor.isActive('orderedList') ? styles.toolBtnActive : ''}`}
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
              title="有序列表"
            >
              <ListOrdered {...ICON} />
            </button>
            <button
              className={`${styles.toolBtn} ${editor.isActive('blockquote') ? styles.toolBtnActive : ''}`}
              onClick={() => editor.chain().focus().toggleBlockquote().run()}
              title="引用"
            >
              <Quote {...ICON} />
            </button>
            <button
              className={`${styles.toolBtn} ${editor.isActive('codeBlock') ? styles.toolBtnActive : ''}`}
              onClick={() => editor.chain().focus().toggleCodeBlock().run()}
              title="代码块"
            >
              <Code {...ICON} />
            </button>
            <div className={styles.toolDivider} />
          </>
        )}
      </div>

      <div className={styles.toolbarRight}>
        <div className={styles.colorPickerWrap}>
          <button
            className={styles.toolBtn}
            onClick={() => setShowColors(!showColors)}
            title="更换颜色"
          >
            <Palette {...ICON} />
          </button>
          {showColors && (
            <div className={styles.colorDropdown}>
              <ColorPicker
                current={colorTheme}
                onChange={(c) => {
                  onColorChange(c)
                  setShowColors(false)
                }}
              />
            </div>
          )}
        </div>
        <button className={styles.toolBtn} onClick={onTogglePin} title={pinned ? '取消置顶' : '置顶'}>
          {pinned ? <PinOff {...ICON} /> : <Pin {...ICON} />}
        </button>
        <button className={styles.toolBtn} onClick={onDuplicate} title="复制">
          <Copy {...ICON} />
        </button>
        <button className={`${styles.toolBtn} ${styles.toolBtnDanger}`} onClick={onDelete} title="删除">
          <Trash2 {...ICON} />
        </button>
      </div>
    </div>
  )
}
