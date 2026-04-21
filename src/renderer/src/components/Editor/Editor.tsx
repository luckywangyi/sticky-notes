import React, { useEffect } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import { MorandiColor } from '../../types'
import { morandiThemes } from '../../styles/themes'
import styles from './Editor.module.css'

interface EditorProps {
  content: string
  colorTheme: MorandiColor
  onChange: (content: string) => void
  onTitleChange?: (title: string) => void
}

export default function Editor({
  content,
  colorTheme,
  onChange
}: EditorProps) {
  const theme = morandiThemes[colorTheme]

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        codeBlock: { HTMLAttributes: { class: styles.codeBlock } }
      }),
      Placeholder.configure({
        placeholder: '写点什么...',
        emptyEditorClass: styles.isEmpty
      })
    ],
    content: content || '',
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML())
    },
    editorProps: {
      attributes: {
        class: styles.prose,
        spellcheck: 'false'
      }
    }
  })

  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content || '')
    }
  }, [content]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={styles.editor} style={{ color: theme.text }}>
      <EditorContent editor={editor} />
    </div>
  )
}
