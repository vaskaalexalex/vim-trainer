import Editor, { type OnMount } from '@monaco-editor/react'
import { useId } from 'react'
import { initVimMode } from 'monaco-vim'
import type { CursorPosition } from '../data/lessons'

type VimEditorProps = {
  value: string
  startCursor: CursorPosition
  onChange: (value: string) => void
  onCursorChange: (cursor: CursorPosition) => void
  onKey: (key: string) => void
  onModeChange: (mode: string) => void
}

function parseMode(statusText: string) {
  const text = statusText.toLowerCase()
  if (text.includes('insert')) return 'Insert'
  if (text.includes('visual')) return 'Visual'
  if (text.startsWith(':') || text.includes('command')) return 'Command'
  return 'Normal'
}

export function VimEditor({
  value,
  startCursor,
  onChange,
  onCursorChange,
  onKey,
  onModeChange,
}: VimEditorProps) {
  const statusId = useId()
  const handleMount: OnMount = (editor) => {
    const statusNode = document.getElementById(statusId)
    const vim = initVimMode(editor, statusNode)

    editor.updateOptions({
      cursorBlinking: 'smooth',
      minimap: { enabled: false },
      fontSize: 15,
      lineNumbers: 'on',
      wordWrap: 'on',
    })
    editor.setPosition({
      lineNumber: startCursor[0] + 1,
      column: startCursor[1] + 1,
    })
    editor.focus()

    const keyDisposable = editor.onKeyDown((event) => {
      onKey(event.browserEvent.key)
    })
    const cursorDisposable = editor.onDidChangeCursorPosition((event) => {
      onCursorChange([event.position.lineNumber - 1, event.position.column - 1])
    })
    const observer = statusNode
      ? new MutationObserver(() => onModeChange(parseMode(statusNode.textContent ?? '')))
      : null

    observer?.observe(statusNode!, { childList: true, subtree: true, characterData: true })
    onModeChange('Normal')
    onCursorChange([startCursor[0], startCursor[1]])

    return () => {
      observer?.disconnect()
      keyDisposable.dispose()
      cursorDisposable.dispose()
      vim.dispose()
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950">
      <Editor
        height="360px"
        defaultLanguage="plaintext"
        theme="vs-dark"
        value={value}
        onChange={(next) => onChange(next ?? '')}
        onMount={handleMount}
        options={{
          automaticLayout: true,
          scrollBeyondLastLine: false,
        }}
      />
      <div
        id={statusId}
        className="border-t border-zinc-800 px-4 py-2 font-mono text-xs text-zinc-400"
      />
    </div>
  )
}
