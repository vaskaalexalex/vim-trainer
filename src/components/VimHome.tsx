import { ArrowRight, Keyboard, Route as RouteIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { lessons } from '../data/lessons'
import { getLessonCompletion, isDayUnlocked, useProgressStore } from '../store/progress'
import { DayNav } from './DayNav'
import { ProgressBar } from './ProgressBar'
import { SectionTabs } from './SectionTabs'

export function VimHome() {
  const drillResults = useProgressStore((state) => state.drillResults)
  const nextLesson =
    lessons.find((lesson) => getLessonCompletion(lesson.day, drillResults) < 80) ?? lessons[0]
  const totalCompleted = lessons.filter(
    (lesson) => getLessonCompletion(lesson.day, drillResults) >= 80,
  ).length
  const totalProgress = Math.round((totalCompleted / lessons.length) * 100)
  const nextUnlocked = isDayUnlocked(nextLesson.day, drillResults)

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#27272a_0,#09090b_48%)] px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <SectionTabs />
            <p className="mt-6 font-mono text-sm uppercase tracking-[0.3em] text-amber-200">
              30-day Cursor Vim trainer
            </p>
            <h1 className="mt-3 max-w-3xl text-4xl font-black tracking-tight text-zinc-50 md:text-6xl">
              Учись Vim extension без мыши, каждый день.
            </h1>
            <p className="mt-4 max-w-2xl text-zinc-300">
              Тренажёр даёт режимы, хоткеи, навигацию, mnemonics и повторение прошлого.
              Monaco + monaco-vim имитируют поведение VSCode/Cursor Vim extension.
            </p>
          </div>
          <Link
            className="inline-flex items-center gap-2 rounded-full bg-amber-300 px-5 py-3 font-bold text-zinc-950 hover:bg-amber-200"
            to={nextUnlocked ? `/vim/day/${nextLesson.day}` : '/vim/day/1'}
          >
            Continue D{nextUnlocked ? nextLesson.day : 1}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </header>

        <section className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-3xl border border-zinc-800 bg-zinc-950/70 p-5">
            <Keyboard className="h-6 w-6 text-amber-200" />
            <h2 className="mt-3 font-bold">Hotkeys</h2>
            <p className="mt-2 text-sm text-zinc-400">
              Клавиши вводятся постепенно: режимы, motions, operators, text objects, IDE actions.
            </p>
          </div>
          <div className="rounded-3xl border border-zinc-800 bg-zinc-950/70 p-5">
            <RouteIcon className="h-6 w-6 text-emerald-200" />
            <h2 className="mt-3 font-bold">Spaced review</h2>
            <p className="mt-2 text-sm text-zinc-400">
              Каждый день повторяет старое и добавляет новое, чтобы mnemonic стала мышцей.
            </p>
          </div>
          <div className="rounded-3xl border border-zinc-800 bg-zinc-950/70 p-5">
            <div className="font-mono text-2xl text-sky-200">{totalProgress}%</div>
            <h2 className="mt-3 font-bold">Progress</h2>
            <div className="mt-3">
              <ProgressBar value={totalProgress} />
            </div>
          </div>
        </section>

        <section className="mt-8 rounded-3xl border border-zinc-800 bg-zinc-950/70 p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold">30 days</h2>
              <p className="text-sm text-zinc-400">День открывается после 80% предыдущего.</p>
            </div>
            <Link className="text-sm font-semibold text-amber-200 hover:text-amber-100" to="/cheatsheet">
              Open cheatsheet
            </Link>
          </div>
          <DayNav />
        </section>
      </div>
    </main>
  )
}
