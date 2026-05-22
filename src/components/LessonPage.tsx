import { ArrowLeft, BookOpen, Lock } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { getLesson } from '../data/lessons'
import { getLessonCompletion, isDayUnlocked, useProgressStore } from '../store/progress'
import { DayNav } from './DayNav'
import { DrillPanel } from './DrillPanel'
import { ProgressBar } from './ProgressBar'
import { SectionTabs } from './SectionTabs'

function MarkdownBlock({ text }: { text: string }) {
  return (
    <div className="prose-vim">
      {text.split('\n').map((line) => {
        if (line.startsWith('### ')) {
          return <h3 key={line}>{line.replace('### ', '')}</h3>
        }

        if (!line.trim()) return null

        const parts = line.split(/(`[^`]+`)/g)
        return (
          <p key={line}>
            {parts.map((part) =>
              part.startsWith('`') && part.endsWith('`') ? (
                <code key={part}>{part.slice(1, -1)}</code>
              ) : (
                part
              ),
            )}
          </p>
        )
      })}
    </div>
  )
}

export function LessonPage() {
  const params = useParams()
  const day = Number(params.day)
  const lesson = getLesson(day)
  const drillResults = useProgressStore((state) => state.drillResults)

  if (!lesson) return <Navigate to="/" replace />

  const unlocked = isDayUnlocked(lesson.day, drillResults)
  const completion = getLessonCompletion(lesson.day, drillResults)

  if (!unlocked) {
    return (
      <main className="min-h-screen bg-zinc-950 px-4 py-8">
        <div className="mx-auto max-w-3xl rounded-3xl border border-zinc-800 bg-zinc-900 p-8 text-center">
          <Lock className="mx-auto h-10 w-10 text-zinc-500" />
          <h1 className="mt-4 text-2xl font-bold">Day {lesson.day} locked</h1>
          <p className="mt-2 text-zinc-400">Пройди 80% прошлого дня, потом возвращайся.</p>
          <Link className="mt-6 inline-block rounded-full bg-amber-300 px-5 py-3 font-bold text-zinc-950" to="/vim">
            Back home
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,#1f2937_0,#09090b_42%)] px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link className="inline-flex items-center gap-2 text-sm text-zinc-300 hover:text-zinc-50" to="/vim">
            <ArrowLeft className="h-4 w-4" />
            Vim
          </Link>
          <div className="flex items-center gap-3">
            <SectionTabs />
            <Link className="text-sm font-semibold text-amber-200 hover:text-amber-100" to="/cheatsheet">
              Cheatsheet
            </Link>
          </div>
        </div>

        <section className="rounded-3xl border border-zinc-800 bg-zinc-950/75 p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-mono text-sm uppercase tracking-[0.3em] text-amber-200">
                Day {lesson.day}
              </p>
              <h1 className="mt-2 text-4xl font-black text-zinc-50">{lesson.topic}</h1>
              <p className="mt-3 text-sm text-zinc-400">
                Review:{' '}
                {lesson.reviewFromDays.length
                  ? lesson.reviewFromDays.map((item) => `D${item}`).join(', ')
                  : 'none'}
              </p>
            </div>
            <div className="min-w-48">
              <div className="mb-2 flex justify-between text-sm text-zinc-400">
                <span>Completion</span>
                <span>{completion}%</span>
              </div>
              <ProgressBar value={completion} />
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_0.75fr]">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
              <div className="mb-3 flex items-center gap-2 font-bold text-zinc-100">
                <BookOpen className="h-5 w-5 text-amber-200" />
                Theory
              </div>
              <MarkdownBlock text={lesson.theoryMd} />
            </div>
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
              <h2 className="font-bold">New keys</h2>
              <div className="mt-3 space-y-2">
                {lesson.newKeys.map((binding) => (
                  <div
                    key={`${binding.key}-${binding.desc}`}
                    className="rounded-xl border border-zinc-800 bg-zinc-950 p-3"
                  >
                    <code className="font-mono text-amber-200">{binding.key}</code>
                    <p className="mt-1 text-sm text-zinc-300">{binding.desc}</p>
                    {binding.mnemonic && (
                      <p className="mt-1 text-xs text-zinc-500">Mnem: {binding.mnemonic}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mt-6 space-y-5">
          {lesson.drills.map((drill, index) => (
            <DrillPanel key={drill.id} drill={drill} index={index} />
          ))}
        </section>

        <section className="mt-8 rounded-3xl border border-zinc-800 bg-zinc-950/70 p-5">
          <h2 className="mb-4 text-xl font-bold">Day map</h2>
          <DayNav activeDay={lesson.day} />
        </section>
      </div>
    </main>
  )
}
