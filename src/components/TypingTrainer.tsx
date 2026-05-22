import { clsx } from 'clsx'
import { RotateCcw } from 'lucide-react'
import type { KeyboardEvent } from 'react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { SessionReport } from '../store/typing'

type TypingTrainerProps = {
  targetText: string
  levelId?: string
  targetWpm?: number
  allowBackspace?: boolean
  onComplete: (report: SessionReport) => void
  onReset?: () => void
}

type TokenRange = {
  token: string
  start: number
  end: number
}

const keyRows = ['qwertyuiop', 'asdfghjkl;', 'zxcvbnm,./']

function addCount(record: Record<string, number>, key: string) {
  record[key] = (record[key] ?? 0) + 1
}

function getTokenRanges(text: string) {
  const ranges: TokenRange[] = []
  const regex = /\S+/g
  let match = regex.exec(text)

  while (match) {
    ranges.push({ token: match[0], start: match.index, end: match.index + match[0].length })
    match = regex.exec(text)
  }

  return ranges
}

function makeReport(
  targetText: string,
  levelId: string | undefined,
  hits: number,
  miss: number,
  missesByIndex: Record<number, number>,
  elapsedMs: number,
): SessionReport {
  const minutes = Math.max(elapsedMs / 60000, 1 / 60000)
  const charHits: Record<string, number> = {}
  const charMisses: Record<string, number> = {}
  const tokenHits: Record<string, number> = {}
  const tokenMisses: Record<string, number> = {}

  Array.from(targetText).forEach((char, index) => {
    if (missesByIndex[index]) {
      addCount(charMisses, char)
    } else {
      addCount(charHits, char)
    }
  })

  getTokenRanges(targetText).forEach(({ token, start, end }) => {
    const hasMiss = Array.from({ length: end - start }).some((_, offset) =>
      Boolean(missesByIndex[start + offset]),
    )
    addCount(hasMiss ? tokenMisses : tokenHits, token)
  })

  return {
    levelId,
    wpm: Math.round((hits / 5 / minutes) * 10) / 10,
    accuracy: hits + miss === 0 ? 1 : hits / (hits + miss),
    hits,
    miss,
    charHits,
    charMisses,
    tokenHits,
    tokenMisses,
  }
}

export function TypingTrainer({
  targetText,
  levelId,
  targetWpm,
  allowBackspace = false,
  onComplete,
  onReset,
}: TypingTrainerProps) {
  const [index, setIndex] = useState(0)
  const [hits, setHits] = useState(0)
  const [miss, setMiss] = useState(0)
  const [missesByIndex, setMissesByIndex] = useState<Record<number, number>>({})
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [completedAt, setCompletedAt] = useState<number | null>(null)
  const trainerRef = useRef<HTMLDivElement>(null)

  const elapsedMs = (completedAt ?? Date.now()) - (startedAt ?? Date.now())
  const minutes = Math.max(elapsedMs / 60000, 1 / 60000)
  const wpm = Math.round((hits / 5 / minutes) * 10) / 10
  const accuracy = hits + miss === 0 ? 100 : Math.round((hits / (hits + miss)) * 100)
  const complete = index >= targetText.length
  const nextChar = targetText[index]

  useEffect(() => {
    setIndex(0)
    setHits(0)
    setMiss(0)
    setMissesByIndex({})
    setStartedAt(null)
    setCompletedAt(null)
    trainerRef.current?.focus()
  }, [targetText])

  const reset = useCallback(() => {
    setIndex(0)
    setHits(0)
    setMiss(0)
    setMissesByIndex({})
    setStartedAt(null)
    setCompletedAt(null)
    onReset?.()
    requestAnimationFrame(() => trainerRef.current?.focus())
  }, [onReset])

  const finish = useCallback(
    (nextHits: number, nextMiss: number, nextMissesByIndex: Record<number, number>) => {
      const now = Date.now()
      const start = startedAt ?? now
      setCompletedAt(now)
      onComplete(makeReport(targetText, levelId, nextHits, nextMiss, nextMissesByIndex, now - start))
    },
    [levelId, onComplete, startedAt, targetText],
  )

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (complete) return
      if (event.metaKey || event.ctrlKey || event.altKey) return

      const expected = targetText[index]
      if (!expected) return

      if (event.key === 'Backspace') {
        if (allowBackspace && index > 0) {
          event.preventDefault()
          const previousIndex = index - 1
          setIndex((value) => value - 1)
          setMiss((value) => value + 1)
          setMissesByIndex((current) => ({
            ...current,
            [previousIndex]: (current[previousIndex] ?? 0) + 1,
          }))
        }
        return
      }

      const typed = event.key === 'Enter' ? '\n' : event.key
      if (typed.length !== 1) return

      event.preventDefault()
      const now = Date.now()
      if (startedAt === null) setStartedAt(now)

      if (typed !== expected) {
        setMiss((value) => value + 1)
        setMissesByIndex((current) => ({
          ...current,
          [index]: (current[index] ?? 0) + 1,
        }))
        return
      }

      const nextIndex = index + 1
      const nextHits = hits + 1
      setIndex(nextIndex)
      setHits(nextHits)

      if (nextIndex >= targetText.length) {
        finish(nextHits, miss, missesByIndex)
      }
    },
    [
      allowBackspace,
      complete,
      finish,
      hits,
      index,
      miss,
      missesByIndex,
      startedAt,
      targetText,
    ],
  )

  const targetChars = useMemo(() => Array.from(targetText), [targetText])

  return (
    <section
      ref={trainerRef}
      className="rounded-3xl border border-zinc-800 bg-zinc-950/80 p-5 shadow-2xl shadow-black/20 outline-none focus:ring-2 focus:ring-sky-300/60"
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="grid gap-3 text-sm text-zinc-300 sm:grid-cols-4">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-3">
            <span className="text-zinc-500">WPM</span>
            <div className="mt-1 font-mono text-zinc-100">{wpm}</div>
          </div>
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-3">
            <span className="text-zinc-500">Accuracy</span>
            <div className="mt-1 font-mono text-zinc-100">{accuracy}%</div>
          </div>
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-3">
            <span className="text-zinc-500">Errors</span>
            <div className="mt-1 font-mono text-zinc-100">{miss}</div>
          </div>
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-3">
            <span className="text-zinc-500">Target</span>
            <div className="mt-1 font-mono text-zinc-100">
              {targetWpm ? `${targetWpm} wpm` : 'adaptive'}
            </div>
          </div>
        </div>
        <button
          className="inline-flex items-center gap-2 rounded-full border border-zinc-700 px-4 py-2 text-sm text-zinc-200 hover:border-zinc-500 hover:bg-zinc-900"
          type="button"
          onClick={reset}
        >
          <RotateCcw className="h-4 w-4" />
          Reset
        </button>
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 font-mono text-2xl leading-relaxed tracking-wide text-zinc-500">
        {targetChars.map((char, charIndex) => (
          <span
            key={`${char}-${charIndex}`}
            className={clsx(
              charIndex < index && 'text-emerald-300',
              missesByIndex[charIndex] && 'bg-red-500/20 text-red-200',
              charIndex === index && 'rounded bg-sky-300 text-zinc-950',
              char === '\n' && 'block',
            )}
          >
            {char === ' ' ? '\u00a0' : char === '\n' ? '↵' : char}
          </span>
        ))}
      </div>

      <div className="mt-5 rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
        <p className="mb-3 text-xs uppercase tracking-[0.25em] text-zinc-500">
          Next key: <span className="font-mono text-sky-200">{nextChar === ' ' ? 'Space' : nextChar}</span>
        </p>
        <div className="space-y-2">
          {keyRows.map((row) => (
            <div key={row} className="flex justify-center gap-1">
              {Array.from(row).map((key) => (
                <span
                  key={key}
                  className={clsx(
                    'min-w-8 rounded-lg border border-zinc-800 px-2 py-1 text-center font-mono text-sm text-zinc-400',
                    nextChar?.toLowerCase() === key && 'border-sky-300 bg-sky-300 text-zinc-950',
                  )}
                >
                  {key}
                </span>
              ))}
            </div>
          ))}
          <div className="flex justify-center">
            <span
              className={clsx(
                'w-48 rounded-lg border border-zinc-800 px-2 py-1 text-center font-mono text-sm text-zinc-400',
                nextChar === ' ' && 'border-sky-300 bg-sky-300 text-zinc-950',
              )}
            >
              Space
            </span>
          </div>
        </div>
      </div>

      {complete && (
        <div className="mt-4 rounded-2xl border border-emerald-400/40 bg-emerald-400/10 p-4 text-sm text-emerald-100">
          Complete. Result saved. Weak keys will appear more often in adaptive practice.
        </div>
      )}
    </section>
  )
}
