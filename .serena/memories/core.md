# Core

- Single frontend app in project root.
- Source root: `src/`.
- Main routes in `src/App.tsx`: `/`, `/day/:day`, `/cheatsheet`.
- Lesson data source: `src/data/lessons/index.ts`; 30-day curriculum stored as typed `Lesson[]`.
- Drill runtime: Monaco editor + monaco-vim in `src/components/VimEditor.tsx`; validation in `src/lib/validate.ts`.
- Progress state: `src/store/progress.ts` persisted to localStorage key `vim-trainer-progress-v1`.
- Read `mem:tech_stack` for packages/build, `mem:conventions` for UI/data conventions, `mem:suggested_commands` for commands, `mem:task_completion` before finishing tasks.