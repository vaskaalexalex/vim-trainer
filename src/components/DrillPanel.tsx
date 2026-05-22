import { RotateCcw, CheckCircle2 } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import type { CursorPosition, Drill } from '../data/lessons'
import { checkDrill } from '../lib/validate'
import { useProgressStore } from '../store/progress'
import { ModeBadge } from './ModeBadge'
import { VimEditor } from './VimEditor'

type DrillPanelProps = {
  drill: Drill
  index: number
}

export function DrillPanel({ drill, index }: DrillPanelProps) {
  const storedResult = useProgressStore((state) => state.drillResults[drill.id])
  const markDrillPassed = useProgressStore((state) => state.markDrillPassed)
  const resetDrill = useProgressStore((state) => state.resetDrill)
  const [buffer, setBuffer] = useState(drill.startText)
  const [cursor, setCursor] = useState<CursorPosition>(drill.startCursor)
  const [keyCount, setKeyCount] = useState(0)
  const [mode, setMode] = useState('Normal')
  const [resetToken, setResetToken] = useState(0)

  const result = useMemo(
    () => checkDrill(buffer, cursor, drill, keyCount),
    [buffer, cursor, drill, keyCount],
  )

  const handleChange = useCallback(
    (value: string) => {
      setBuffer(value)
      const next = checkDrill(value, cursor, drill, keyCount)
      if (next.passed && !storedResult?.passed) {
        markDrillPassed(drill.id, keyCount)
      }
    },
    [cursor, drill, keyCount, markDrillPassed, storedResult?.passed],
  )

  const handleCursorChange = useCallback(
    (nextCursor: CursorPosition) => {
      setCursor(nextCursor)
      const next = checkDrill(buffer, nextCursor, drill, keyCount)
      if (next.passed && !storedResult?.passed) {
        markDrillPassed(drill.id, keyCount)
      }
    },
    [buffer, drill, keyCount, markDrillPassed, storedResult?.passed],
  )

  const handleReset = () => {
    setBuffer(drill.startText)
    setCursor(drill.startCursor)
    setKeyCount(0)
    setMode('Normal')
    setResetToken((value) => value + 1)
    resetDrill(drill.id)
  }

  return (
    <section className="rounded-3xl border border-zinc-800 bg-zinc-950/80 p-5 shadow-2xl shadow-black/20">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-zinc-500">
            Drill {index + 1}
          </p>
          <h3 className="mt-1 text-xl font-bold text-zinc-50">{drill.title}</h3>
          <p className="mt-2 max-w-2xl text-sm text-zinc-300">{drill.prompt}</p>
        </div>
        <div className="flex items-center gap-2">
          <ModeBadge mode={mode} />
          {storedResult?.passed && <CheckCircle2 className="h-5 w-5 text-emerald-300" />}
        </div>
      </div>

      <div className="mb-4 grid gap-3 text-sm text-zinc-300 md:grid-cols-3">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-3">
          <span className="text-zinc-500">Keys</span>
          <div className="mt-1 font-mono text-zinc-100">
            {keyCount}
            {drill.maxKeystrokes ? ` / ${drill.maxKeystrokes}` : ''}
          </div>
        </div>
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-3">
          <span className="text-zinc-500">Cursor</span>
          <div className="mt-1 font-mono text-zinc-100">
            {cursor[0] + 1}:{cursor[1] + 1}
          </div>
        </div>
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-3">
          <span className="text-zinc-500">Status</span>
          <div className="mt-1 font-mono text-zinc-100">
            {storedResult?.passed || result.passed ? 'passed' : 'training'}
          </div>
        </div>
      </div>

      <VimEditor
        key={`${drill.id}-${resetToken}`}
        value={buffer}
        startCursor={drill.startCursor}
        onChange={handleChange}
        onCursorChange={handleCursorChange}
        onKey={() => setKeyCount((value) => value + 1)}
        onModeChange={setMode}
      />

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        <div className="text-zinc-400">
          <span className="text-zinc-500">Hint:</span> {drill.hint}
          {drill.mnemonic && (
            <span className="ml-3 text-amber-200">Mnemonic: {drill.mnemonic}</span>
          )}
        </div>
        <button
          className="inline-flex items-center gap-2 rounded-full border border-zinc-700 px-4 py-2 text-zinc-200 hover:border-zinc-500 hover:bg-zinc-900"
          type="button"
          onClick={handleReset}
        >
          <RotateCcw className="h-4 w-4" />
          Reset drill
        </button>
      </div>
    </section>
  )
}
