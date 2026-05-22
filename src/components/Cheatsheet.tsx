import { ArrowLeft, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAllKeys } from '../data/lessons'
import { isDayUnlocked, useProgressStore } from '../store/progress'
import { SectionTabs } from './SectionTabs'

export function Cheatsheet() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const drillResults = useProgressStore((state) => state.drillResults)

  const keys = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return getAllKeys().filter((binding) => {
      if (!isDayUnlocked(binding.day, drillResults)) return false
      if (category !== 'all' && binding.category !== category) return false
      if (!normalized) return true
      return [binding.key, binding.desc, binding.mnemonic, binding.topic]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(normalized))
    })
  }, [category, drillResults, query])

  return (
    <main className="min-h-screen bg-zinc-950 px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link className="inline-flex items-center gap-2 text-sm text-zinc-300 hover:text-zinc-50" to="/vim">
            <ArrowLeft className="h-4 w-4" />
            Vim
          </Link>
          <SectionTabs />
        </div>

        <header className="mt-6 rounded-3xl border border-zinc-800 bg-zinc-900/70 p-6">
          <p className="font-mono text-sm uppercase tracking-[0.3em] text-amber-200">
            Unlocked hotkeys
          </p>
          <h1 className="mt-2 text-4xl font-black text-zinc-50">Cheatsheet</h1>
          <div className="mt-5 grid gap-3 md:grid-cols-[1fr_220px]">
            <label className="flex items-center gap-3 rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3">
              <Search className="h-4 w-4 text-zinc-500" />
              <input
                className="w-full bg-transparent text-zinc-100 outline-none"
                placeholder="Search key, action, mnemonic..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
            <select
              className="rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-zinc-100 outline-none"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="all">All categories</option>
              <option value="mode">Mode</option>
              <option value="navigation">Navigation</option>
              <option value="edit">Edit</option>
              <option value="operator">Operator</option>
              <option value="search">Search</option>
              <option value="vscode">VSCode/Cursor</option>
            </select>
          </div>
        </header>

        <section className="mt-6 grid gap-3">
          {keys.map((binding) => (
            <Link
              key={`${binding.day}-${binding.key}-${binding.desc}`}
              className="grid gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 hover:border-amber-300/60 md:grid-cols-[80px_160px_1fr_1fr]"
              to={`/vim/day/${binding.day}`}
            >
              <span className="font-mono text-sm text-zinc-500">D{binding.day}</span>
              <code className="font-mono text-amber-200">{binding.key}</code>
              <span className="text-zinc-200">{binding.desc}</span>
              <span className="text-sm text-zinc-500">{binding.mnemonic ?? binding.topic}</span>
            </Link>
          ))}
          {!keys.length && (
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-8 text-center text-zinc-400">
              No keys found. Unlock more days or change filter.
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
