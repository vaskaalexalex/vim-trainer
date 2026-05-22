import { Brain, Keyboard } from 'lucide-react'
import { Link } from 'react-router-dom'
import { clsx } from 'clsx'
import { typingLevels } from '../data/typing/levels'
import {
  getTypingProgress,
  getWeakCharacters,
  isTypingLevelUnlocked,
  useTypingStore,
} from '../store/typing'
import { ProgressBar } from './ProgressBar'
import { SectionTabs } from './SectionTabs'

export function TypingHome() {
  const levelResults = useTypingStore((state) => state.levelResults)
  const charStats = useTypingStore((state) => state.charStats)
  const sessions = useTypingStore((state) => state.sessions)
  const progress = getTypingProgress(levelResults)
  const weakChars = getWeakCharacters(charStats, 3)
  const recent = sessions.slice(0, 5)
  const averageWpm = recent.length
    ? Math.round(recent.reduce((sum, session) => sum + session.wpm, 0) / recent.length)
    : 0
  const averageAccuracy = recent.length
    ? Math.round(
        (recent.reduce((sum, session) => sum + session.accuracy, 0) / recent.length) * 100,
      )
    : 0

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#172554_0,#09090b_48%)] px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <SectionTabs />
            <p className="mt-6 font-mono text-sm uppercase tracking-[0.3em] text-sky-200">
              Touch typing for developers
            </p>
            <h1 className="mt-3 max-w-3xl text-4xl font-black tracking-tight text-zinc-50 md:text-6xl">
              Train English, code, and Vim commands without looking down.
            </h1>
            <p className="mt-4 max-w-2xl text-zinc-300">
              Levels build finger memory. Adaptive practice stores mistakes and repeats weak
              letters, words, code tokens, and Vim commands more often.
            </p>
          </div>
          <Link
            className="inline-flex items-center gap-2 rounded-full bg-sky-300 px-5 py-3 font-bold text-zinc-950 hover:bg-sky-200"
            to="/typing/adaptive"
          >
            Adaptive practice
            <Brain className="h-4 w-4" />
          </Link>
        </header>

        <section className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-3xl border border-zinc-800 bg-zinc-950/70 p-5">
            <Keyboard className="h-6 w-6 text-sky-200" />
            <h2 className="mt-3 font-bold">Developer English</h2>
            <p className="mt-2 text-sm text-zinc-400">
              Practice everyday code words, punctuation, TypeScript snippets, and Vim command
              notation.
            </p>
          </div>
          <div className="rounded-3xl border border-zinc-800 bg-zinc-950/70 p-5">
            <div className="font-mono text-2xl text-emerald-200">
              {averageWpm ? `${averageWpm} wpm` : 'new'}
            </div>
            <h2 className="mt-3 font-bold">Recent pace</h2>
            <p className="mt-2 text-sm text-zinc-400">
              {averageAccuracy ? `${averageAccuracy}% average accuracy from last 5 sessions.` : 'Complete one run to start tracking pace.'}
            </p>
          </div>
          <div className="rounded-3xl border border-zinc-800 bg-zinc-950/70 p-5">
            <div className="font-mono text-2xl text-amber-200">{progress}%</div>
            <h2 className="mt-3 font-bold">Typing progress</h2>
            <div className="mt-3">
              <ProgressBar value={progress} />
            </div>
            <p className="mt-2 text-sm text-zinc-400">
              Weak keys: {weakChars.length ? weakChars.join(' ') : 'none yet'}
            </p>
          </div>
        </section>

        <section className="mt-8 rounded-3xl border border-zinc-800 bg-zinc-950/70 p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold">Typing levels</h2>
              <p className="text-sm text-zinc-400">
                Next level opens after 95% accuracy and its target WPM.
              </p>
            </div>
            <Link className="text-sm font-semibold text-sky-200 hover:text-sky-100" to="/typing/adaptive">
              Open adaptive
            </Link>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {typingLevels.map((level) => {
              const result = levelResults[level.id]
              const unlocked = isTypingLevelUnlocked(level.id, levelResults)
              const content = (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-xs uppercase tracking-[0.25em] text-zinc-500">
                        L{level.order}
                      </p>
                      <h3 className="mt-1 text-lg font-bold">{level.title}</h3>
                    </div>
                    <span className="font-mono text-sm text-zinc-400">{level.targetWpm} wpm</span>
                  </div>
                  <p className="mt-2 text-sm text-zinc-400">{level.subtitle}</p>
                  {result && (
                    <p className="mt-3 font-mono text-xs text-zinc-500">
                      Best: {result.wpm} wpm / {Math.round(result.accuracy * 100)}%
                    </p>
                  )}
                </>
              )

              const className = clsx(
                'rounded-2xl border p-4 text-left transition',
                result?.passed
                  ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-100'
                  : unlocked
                    ? 'border-zinc-700 bg-zinc-900 text-zinc-100 hover:border-sky-300/60'
                    : 'border-zinc-800 bg-zinc-950 text-zinc-600',
              )

              if (!unlocked) {
                return (
                  <div key={level.id} className={className}>
                    {content}
                  </div>
                )
              }

              return (
                <Link key={level.id} className={className} to={`/typing/level/${level.id}`}>
                  {content}
                </Link>
              )
            })}
          </div>
        </section>
      </div>
    </main>
  )
}
