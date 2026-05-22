import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { lessons } from '../data/lessons'

type DrillResult = {
  passed: boolean
  keyCount: number
  completedAt: string
}

type ProgressState = {
  drillResults: Record<string, DrillResult>
  markDrillPassed: (drillId: string, keyCount: number) => void
  resetDrill: (drillId: string) => void
  resetAll: () => void
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set) => ({
      drillResults: {},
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
      resetAll: () => set({ drillResults: {} }),
    }),
    {
      name: 'vim-trainer-progress-v1',
      partialize: (state) => ({ drillResults: state.drillResults }),
    },
  ),
)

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
