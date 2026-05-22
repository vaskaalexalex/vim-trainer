import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { lessons } from '../data/lessons'
import {
  deleteAllVimProgress,
  deleteVimDrillResult,
  fetchVimProgress,
  syncAllVimProgress,
  syncVimDrillResult,
} from '../lib/sync'

export type DrillResult = {
  passed: boolean
  keyCount: number
  completedAt: string
}

type ProgressState = {
  drillResults: Record<string, DrillResult>
  syncUserId: string | null
  hydrateFromSupabase: (userId: string) => Promise<void>
  markDrillPassed: (drillId: string, keyCount: number) => void
  resetDrill: (drillId: string) => void
  resetAll: () => void
  clearLocal: () => void
}

function getNewerResult(left?: DrillResult, right?: DrillResult) {
  if (!left) return right
  if (!right) return left

  if (left.passed !== right.passed) return left.passed ? left : right

  return new Date(left.completedAt).getTime() >= new Date(right.completedAt).getTime()
    ? left
    : right
}

function mergeDrillResults(
  local: Record<string, DrillResult>,
  remote: Record<string, DrillResult>,
) {
  const merged: Record<string, DrillResult> = { ...remote }
  Object.entries(local).forEach(([drillId, result]) => {
    merged[drillId] = getNewerResult(result, merged[drillId])!
  })
  return merged
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      drillResults: {},
      syncUserId: null,
      hydrateFromSupabase: async (userId) => {
        const remote = await fetchVimProgress(userId)
        const merged = mergeDrillResults(get().drillResults, remote)
        set({ drillResults: merged, syncUserId: userId })
        await syncAllVimProgress(userId, merged)
      },
      markDrillPassed: (drillId, keyCount) =>
        set((state) => ({
          drillResults: {
            ...state.drillResults,
            [drillId]: {
              passed: true,
              keyCount,
              completedAt: new Date().toISOString(),
            },
          },
        })),
      resetDrill: (drillId) =>
        set((state) => {
          const next = { ...state.drillResults }
          delete next[drillId]
          return { drillResults: next }
        }),
      resetAll: () => {
        const userId = get().syncUserId
        set({ drillResults: {} })
        if (userId) void deleteAllVimProgress(userId)
      },
      clearLocal: () => set({ drillResults: {}, syncUserId: null }),
    }),
    {
      name: 'vim-trainer-progress-v1',
      partialize: (state) => ({ drillResults: state.drillResults }),
    },
  ),
)

useProgressStore.subscribe((state, previousState) => {
  const userId = state.syncUserId
  if (!userId || state.drillResults === previousState.drillResults) return

  Object.entries(state.drillResults).forEach(([drillId, result]) => {
    if (previousState.drillResults[drillId] !== result) {
      void syncVimDrillResult(userId, drillId, result)
    }
  })

  Object.keys(previousState.drillResults).forEach((drillId) => {
    if (!state.drillResults[drillId]) {
      void deleteVimDrillResult(userId, drillId)
    }
  })
})

export function getLessonCompletion(
  day: number,
  drillResults: Record<string, DrillResult>,
) {
  const lesson = lessons.find((item) => item.day === day)
  if (!lesson) return 0

  const passed = lesson.drills.filter((drill) => drillResults[drill.id]?.passed).length
  return Math.round((passed / lesson.drills.length) * 100)
}

export function isDayUnlocked(day: number, drillResults: Record<string, DrillResult>) {
  if (day <= 1) return true
  return getLessonCompletion(day - 1, drillResults) >= 80
}
