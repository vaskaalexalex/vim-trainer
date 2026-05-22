import { ArrowLeft, Lock } from 'lucide-react'
import { useMemo } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { getTypingLevel } from '../data/typing/levels'
import { isTypingLevelUnlocked, useTypingStore } from '../store/typing'
import { SectionTabs } from './SectionTabs'
import { TypingTrainer } from './TypingTrainer'

export function TypingLessonPage() {
  const { id } = useParams()
  const level = id ? getTypingLevel(id) : undefined
  const levelResults = useTypingStore((state) => state.levelResults)
  const recordSession = useTypingStore((state) => state.recordSession)
  const sample = useMemo(() => {
    if (!level) return ''
    return level.samples[level.order % level.samples.length]
  }, [level])

  if (!level) return <Navigate to="/typing" replace />

  const unlocked = isTypingLevelUnlocked(level.id, levelResults)
  const result = levelResults[level.id]

  if (!unlocked) {
    return (
      <main className="min-h-screen bg-zinc-950 px-4 py-8">
        <div className="mx-auto max-w-3xl rounded-3xl border border-zinc-800 bg-zinc-900 p-8 text-center">
          <Lock className="mx-auto h-10 w-10 text-zinc-500" />
          <h1 className="mt-4 text-2xl font-bold">Level {level.order} locked</h1>
          <p className="mt-2 text-zinc-400">
            Pass previous level with 95% accuracy and target WPM first.
          </p>
          <Link className="mt-6 inline-block rounded-full bg-sky-300 px-5 py-3 font-bold text-zinc-950" to="/typing">
            Back to typing
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,#172554_0,#09090b_42%)] px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link className="inline-flex items-center gap-2 text-sm text-zinc-300 hover:text-zinc-50" to="/typing">
            <ArrowLeft className="h-4 w-4" />
            Typing
          </Link>
          <SectionTabs />
        </div>

        <section className="mb-6 rounded-3xl border border-zinc-800 bg-zinc-950/75 p-6">
          <p className="font-mono text-sm uppercase tracking-[0.3em] text-sky-200">
            Level {level.order}
          </p>
          <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-4xl font-black text-zinc-50">{level.title}</h1>
              <p className="mt-3 max-w-2xl text-sm text-zinc-400">{level.subtitle}</p>
            </div>
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 text-sm">
              <div className="text-zinc-500">Pass target</div>
              <div className="mt-1 font-mono text-zinc-100">95% / {level.targetWpm} wpm</div>
              {result && (
                <div className="mt-2 font-mono text-xs text-zinc-500">
                  Last: {result.wpm} wpm / {Math.round(result.accuracy * 100)}%
                </div>
              )}
            </div>
          </div>
        </section>

        <TypingTrainer
          levelId={level.id}
          targetText={sample}
          targetWpm={level.targetWpm}
          onComplete={recordSession}
        />
      </div>
    </main>
  )
}
