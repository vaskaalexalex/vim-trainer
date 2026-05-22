import { ArrowLeft, Shuffle } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { allTypingTokens } from '../data/typing/corpus'
import type { CharStat, TokenStat } from '../store/typing'
import { getWeakCharacters, useTypingStore } from '../store/typing'
import { SectionTabs } from './SectionTabs'
import { TypingTrainer } from './TypingTrainer'

const TARGET_LENGTH = 54
const COOLDOWN_MS = 5 * 60 * 1000

function scoreStat(stat?: CharStat | TokenStat) {
  if (!stat) return 1

  const ageMs = Date.now() - new Date(stat.lastSeen).getTime()
  const recentPenalty = stat.miss === 0 && stat.hits >= 3 && ageMs < COOLDOWN_MS ? 0.05 : 1
  const recencyBoost = ageMs > COOLDOWN_MS ? 1.2 : 1
  return ((stat.miss + 1) / (stat.hits + 1)) * recencyBoost * recentPenalty
}

function weightedTokens(tokenStats: Record<string, TokenStat>, charStats: Record<string, CharStat>) {
  return allTypingTokens
    .map((token) => {
      const tokenScore = scoreStat(tokenStats[token])
      const charScore = Math.max(...Array.from(token).map((char) => scoreStat(charStats[char])))
      return { token, score: Math.max(tokenScore, charScore) }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 24)
}

function shuffle<T>(items: T[]) {
  return items
    .map((item) => ({ item, rank: Math.random() }))
    .sort((a, b) => a.rank - b.rank)
    .map(({ item }) => item)
}

function generatePrompt(tokenStats: Record<string, TokenStat>, charStats: Record<string, CharStat>) {
  const weakChars = getWeakCharacters(charStats, 6)
  const candidates = shuffle(weightedTokens(tokenStats, charStats))
  const parts: string[] = []
  let cursor = 0

  while (parts.join(' ').length < TARGET_LENGTH) {
    const candidate = candidates[cursor % candidates.length]
    parts.push(candidate?.token ?? allTypingTokens[cursor % allTypingTokens.length])
    cursor += 1
  }

  if (weakChars.length) {
    parts.splice(1, 0, weakChars.join(''))
  }

  return parts.join(' ').slice(0, TARGET_LENGTH).trim()
}

export function TypingAdaptive() {
  const tokenStats = useTypingStore((state) => state.tokenStats)
  const charStats = useTypingStore((state) => state.charStats)
  const recordSession = useTypingStore((state) => state.recordSession)
  const seed = useMemo(() => generatePrompt(tokenStats, charStats), [charStats, tokenStats])
  const [targetText, setTargetText] = useState(seed)

  const nextPrompt = useCallback(() => {
    setTargetText(generatePrompt(useTypingStore.getState().tokenStats, useTypingStore.getState().charStats))
  }, [])

  const handleComplete = useCallback(
    (report: Parameters<typeof recordSession>[0]) => {
      recordSession(report)
      nextPrompt()
    },
    [nextPrompt, recordSession],
  )

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,#164e63_0,#09090b_42%)] px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link className="inline-flex items-center gap-2 text-sm text-zinc-300 hover:text-zinc-50" to="/typing">
            <ArrowLeft className="h-4 w-4" />
            Typing
          </Link>
          <SectionTabs />
        </div>

        <section className="mb-6 rounded-3xl border border-zinc-800 bg-zinc-950/75 p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-mono text-sm uppercase tracking-[0.3em] text-sky-200">
                Adaptive typing
              </p>
              <h1 className="mt-2 text-4xl font-black text-zinc-50">
                Fix weak keys, dev words, and Vim commands.
              </h1>
              <p className="mt-3 max-w-2xl text-sm text-zinc-400">
                Mistakes are synced to your account. Tokens with worse hit/miss ratio appear more often;
                clean tokens cool down for a few minutes.
              </p>
            </div>
            <button
              className="inline-flex items-center gap-2 rounded-full border border-zinc-700 px-4 py-2 text-sm text-zinc-200 hover:border-sky-300 hover:bg-zinc-900"
              type="button"
              onClick={nextPrompt}
            >
              <Shuffle className="h-4 w-4" />
              New prompt
            </button>
          </div>
        </section>

        <TypingTrainer
          allowBackspace
          targetText={targetText}
          onComplete={handleComplete}
          onReset={nextPrompt}
        />
      </div>
    </main>
  )
}
