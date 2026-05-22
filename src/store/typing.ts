import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { typingLevels } from '../data/typing/levels'
import {
  deleteAllTypingProgress,
  fetchTypingProgress,
  syncTypingProgress,
} from '../lib/sync'

export type CharStat = {
  hits: number
  miss: number
  lastSeen: string
}

export type TokenStat = {
  hits: number
  miss: number
  lastSeen: string
}

export type LevelResult = {
  wpm: number
  accuracy: number
  passed: boolean
  completedAt: string
}

export type SessionReport = {
  levelId?: string
  wpm: number
  accuracy: number
  hits: number
  miss: number
  charHits: Record<string, number>
  charMisses: Record<string, number>
  tokenHits: Record<string, number>
  tokenMisses: Record<string, number>
}

type TypingState = {
  charStats: Record<string, CharStat>
  tokenStats: Record<string, TokenStat>
  levelResults: Record<string, LevelResult>
  sessions: LevelResult[]
  syncUserId: string | null
  hydrateFromSupabase: (userId: string) => Promise<void>
  recordSession: (session: SessionReport) => void
  resetLevel: (id: string) => void
  resetAll: () => void
  clearLocal: () => void
}

function mergeCounts<T extends CharStat | TokenStat>(
  stats: Record<string, T>,
  hits: Record<string, number>,
  misses: Record<string, number>,
  now: string,
) {
  const next = { ...stats }
  const keys = new Set([...Object.keys(hits), ...Object.keys(misses)])

  keys.forEach((key) => {
    const current = next[key] ?? { hits: 0, miss: 0, lastSeen: now }
    next[key] = {
      hits: current.hits + (hits[key] ?? 0),
      miss: current.miss + (misses[key] ?? 0),
      lastSeen: now,
    } as T
  })

  return next
}

function mergeStats<T extends CharStat | TokenStat>(
  local: Record<string, T>,
  remote: Record<string, T>,
) {
  const merged: Record<string, T> = { ...remote }
  Object.entries(local).forEach(([key, value]) => {
    const current = merged[key]
    merged[key] = {
      hits: Math.max(value.hits, current?.hits ?? 0),
      miss: Math.max(value.miss, current?.miss ?? 0),
      lastSeen:
        !current || new Date(value.lastSeen).getTime() > new Date(current.lastSeen).getTime()
          ? value.lastSeen
          : current.lastSeen,
    } as T
  })
  return merged
}

function mergeLevelResult(local?: LevelResult, remote?: LevelResult) {
  if (!local) return remote
  if (!remote) return local

  return {
    wpm: Math.max(local.wpm, remote.wpm),
    accuracy: Math.max(local.accuracy, remote.accuracy),
    passed: local.passed || remote.passed,
    completedAt:
      new Date(local.completedAt).getTime() > new Date(remote.completedAt).getTime()
        ? local.completedAt
        : remote.completedAt,
  }
}

function mergeLevelResults(
  local: Record<string, LevelResult>,
  remote: Record<string, LevelResult>,
) {
  const merged: Record<string, LevelResult> = { ...remote }
  Object.entries(local).forEach(([levelId, result]) => {
    merged[levelId] = mergeLevelResult(result, merged[levelId])!
  })
  return merged
}

function mergeSessions(local: LevelResult[], remote: LevelResult[]) {
  const seen = new Set<string>()
  return [...remote, ...local]
    .filter((session) => {
      const key = `${session.completedAt}:${session.wpm}:${session.accuracy}:${session.passed}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    .sort((left, right) => new Date(right.completedAt).getTime() - new Date(left.completedAt).getTime())
    .slice(0, 20)
}

export const useTypingStore = create<TypingState>()(
  persist(
    (set, get) => ({
      charStats: {},
      tokenStats: {},
      levelResults: {},
      sessions: [],
      syncUserId: null,
      hydrateFromSupabase: async (userId) => {
        const remote = await fetchTypingProgress(userId)
        const merged = {
          charStats: mergeStats(get().charStats, remote.charStats),
          tokenStats: mergeStats(get().tokenStats, remote.tokenStats),
          levelResults: mergeLevelResults(get().levelResults, remote.levelResults),
          sessions: mergeSessions(get().sessions, remote.sessions),
        }
        set({ ...merged, syncUserId: userId })
        await syncTypingProgress(userId, { ...merged, sessions: [] })
      },
      recordSession: (session) =>
        set((state) => {
          const now = new Date().toISOString()
          const level = session.levelId
            ? typingLevels.find((item) => item.id === session.levelId)
            : undefined
          const existing = session.levelId ? state.levelResults[session.levelId] : undefined
          const passed = Boolean(
            existing?.passed ||
            level && session.accuracy >= 0.95 && session.wpm >= level.targetWpm,
          )
          const result: LevelResult = {
            wpm: Math.max(session.wpm, existing?.wpm ?? 0),
            accuracy: Math.max(session.accuracy, existing?.accuracy ?? 0),
            passed,
            completedAt: now,
          }

          return {
            charStats: mergeCounts(state.charStats, session.charHits, session.charMisses, now),
            tokenStats: mergeCounts(state.tokenStats, session.tokenHits, session.tokenMisses, now),
            levelResults: session.levelId
              ? {
                  ...state.levelResults,
                  [session.levelId]: result,
                }
              : state.levelResults,
            sessions: [result, ...state.sessions].slice(0, 20),
          }
        }),
      resetLevel: (id) =>
        set((state) => {
          const next = { ...state.levelResults }
          delete next[id]
          return { levelResults: next }
        }),
      resetAll: () => {
        const userId = get().syncUserId
        set({ charStats: {}, tokenStats: {}, levelResults: {}, sessions: [] })
        if (userId) void deleteAllTypingProgress(userId)
      },
      clearLocal: () =>
        set({ charStats: {}, tokenStats: {}, levelResults: {}, sessions: [], syncUserId: null }),
    }),
    {
      name: 'typing-trainer-v1',
      partialize: (state) => ({
        charStats: state.charStats,
        tokenStats: state.tokenStats,
        levelResults: state.levelResults,
        sessions: state.sessions,
      }),
    },
  ),
)

useTypingStore.subscribe((state, previousState) => {
  const userId = state.syncUserId
  if (!userId) return

  const stateChanged =
    state.charStats !== previousState.charStats ||
    state.tokenStats !== previousState.tokenStats ||
    state.levelResults !== previousState.levelResults ||
    state.sessions !== previousState.sessions

  if (!stateChanged) return

  void syncTypingProgress(userId, {
    charStats: state.charStats,
    tokenStats: state.tokenStats,
    levelResults: state.levelResults,
    sessions: state.sessions === previousState.sessions ? [] : state.sessions.slice(0, 1),
  })
})

export function isTypingLevelUnlocked(
  levelId: string,
  levelResults: Record<string, LevelResult>,
) {
  const level = typingLevels.find((item) => item.id === levelId)
  if (!level || level.order <= 1) return true

  const previous = typingLevels.find((item) => item.order === level.order - 1)
  if (!previous) return true

  return levelResults[previous.id]?.passed === true
}

export function getTypingProgress(levelResults: Record<string, LevelResult>) {
  const passed = typingLevels.filter((level) => levelResults[level.id]?.passed).length
  return Math.round((passed / typingLevels.length) * 100)
}

export function getWeakCharacters(charStats: Record<string, CharStat>, limit = 3) {
  return Object.entries(charStats)
    .filter(([, stat]) => stat.miss > 0)
    .sort(([, a], [, b]) => b.miss / (b.hits + 1) - a.miss / (a.hits + 1))
    .slice(0, limit)
    .map(([char]) => char)
}
