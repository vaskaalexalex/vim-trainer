import { ArrowRight, Code2, Keyboard } from 'lucide-react'
import { Link } from 'react-router-dom'
import { lessons } from '../data/lessons'
import { supabase } from '../lib/supabase'
import { getLessonCompletion, useProgressStore } from '../store/progress'
import { getTypingProgress, getWeakCharacters, useTypingStore } from '../store/typing'
import { ProgressBar } from './ProgressBar'

export function Hub() {
  const drillResults = useProgressStore((state) => state.drillResults)
  const levelResults = useTypingStore((state) => state.levelResults)
  const charStats = useTypingStore((state) => state.charStats)
  const sessions = useTypingStore((state) => state.sessions)
  const vimCompleted = lessons.filter(
    (lesson) => getLessonCompletion(lesson.day, drillResults) >= 80,
  ).length
  const vimProgress = Math.round((vimCompleted / lessons.length) * 100)
  const typingProgress = getTypingProgress(levelResults)
  const recent = sessions.slice(0, 5)
  const averageWpm = recent.length
    ? Math.round(recent.reduce((sum, session) => sum + session.wpm, 0) / recent.length)
    : 0
  const averageAccuracy = recent.length
    ? Math.round(
        (recent.reduce((sum, session) => sum + session.accuracy, 0) / recent.length) * 100,
      )
    : 0
  const weakChars = getWeakCharacters(charStats, 3)

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#27272a_0,#09090b_52%)] px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <header className="py-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-sm uppercase tracking-[0.3em] text-amber-200">
              Keyboard training hub
            </p>
            <button
              className="rounded-full border border-zinc-700 px-4 py-2 text-sm text-zinc-300 hover:border-zinc-500 hover:bg-zinc-900"
              type="button"
              onClick={() => void supabase?.auth.signOut()}
            >
              Sign out
            </button>
          </div>
          <h1 className="mt-3 max-w-4xl text-4xl font-black tracking-tight text-zinc-50 md:text-6xl">
            Learn Vim and developer touch typing in one place.
          </h1>
          <p className="mt-4 max-w-2xl text-zinc-300">
            Pick the path: command your editor with Vim, or train English, code punctuation, and
            Vim command strings with adaptive error review.
          </p>
        </header>

        <section className="grid gap-5 lg:grid-cols-2">
          <Link
            className="group rounded-3xl border border-zinc-800 bg-zinc-950/75 p-6 transition hover:border-amber-300/60"
            to="/vim"
          >
            <div className="flex items-start justify-between gap-4">
              <Code2 className="h-8 w-8 text-amber-200" />
              <ArrowRight className="h-5 w-5 text-zinc-500 transition group-hover:translate-x-1 group-hover:text-amber-200" />
            </div>
            <h2 className="mt-8 text-3xl font-black text-zinc-50">Vim trainer</h2>
            <p className="mt-3 text-zinc-400">
              30 days of modes, motions, operators, text objects, search, macros, and Cursor IDE
              actions.
            </p>
            <div className="mt-6">
              <div className="mb-2 flex justify-between text-sm text-zinc-400">
                <span>Progress</span>
                <span>{vimProgress}%</span>
              </div>
              <ProgressBar value={vimProgress} />
            </div>
          </Link>

          <Link
            className="group rounded-3xl border border-zinc-800 bg-zinc-950/75 p-6 transition hover:border-sky-300/60"
            to="/typing"
          >
            <div className="flex items-start justify-between gap-4">
              <Keyboard className="h-8 w-8 text-sky-200" />
              <ArrowRight className="h-5 w-5 text-zinc-500 transition group-hover:translate-x-1 group-hover:text-sky-200" />
            </div>
            <h2 className="mt-8 text-3xl font-black text-zinc-50">Touch typing</h2>
            <p className="mt-3 text-zinc-400">
              Developer English, code fragments, symbols, and Vim commands. Mistakes are stored and
              repeated by adaptive practice.
            </p>
            <div className="mt-6">
              <div className="mb-2 flex justify-between text-sm text-zinc-400">
                <span>Progress</span>
                <span>{typingProgress}%</span>
              </div>
              <ProgressBar value={typingProgress} />
              <p className="mt-3 text-sm text-zinc-500">
                {averageWpm
                  ? `${averageWpm} wpm / ${averageAccuracy}% acc. Weak: ${weakChars.join(' ') || 'none'}`
                  : 'No typing sessions yet.'}
              </p>
            </div>
          </Link>
        </section>
      </div>
    </main>
  )
}
