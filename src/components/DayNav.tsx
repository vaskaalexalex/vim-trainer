import { Link } from 'react-router-dom'
import { clsx } from 'clsx'
import { lessons } from '../data/lessons'
import { getLessonCompletion, isDayUnlocked, useProgressStore } from '../store/progress'

type DayNavProps = {
  activeDay?: number
}

export function DayNav({ activeDay }: DayNavProps) {
  const drillResults = useProgressStore((state) => state.drillResults)

  return (
    <div className="grid grid-cols-5 gap-2 md:grid-cols-10">
      {lessons.map((lesson) => {
        const unlocked = isDayUnlocked(lesson.day, drillResults)
        const completion = getLessonCompletion(lesson.day, drillResults)
        const className = clsx(
          'rounded-2xl border p-3 text-left transition',
          activeDay === lesson.day && 'ring-2 ring-amber-300/70',
          completion >= 80
            ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-100'
            : unlocked
              ? 'border-zinc-700 bg-zinc-900 text-zinc-100 hover:border-amber-300/60'
              : 'border-zinc-800 bg-zinc-950 text-zinc-600',
        )

        const content = (
          <>
            <div className="font-mono text-sm">D{lesson.day}</div>
            <div className="mt-1 text-xs">{completion}%</div>
          </>
        )

        if (!unlocked) {
          return (
            <div key={lesson.day} className={className} title="Locked">
              {content}
            </div>
          )
        }

        return (
          <Link key={lesson.day} className={className} to={`/vim/day/${lesson.day}`}>
            {content}
          </Link>
        )
      })}
    </div>
  )
}
