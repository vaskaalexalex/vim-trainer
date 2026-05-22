# Tech Stack

- Vite 5 + React 18 + TypeScript.
- Package manager: npm; scripts in `package.json`.
- Styling: Tailwind CSS v4 via `@tailwindcss/vite`, global import in `src/index.css`.
- Routing: `react-router-dom`.
- Editor: `@monaco-editor/react` with `monaco-vim`; local declaration for `monaco-vim` in `src/vite-env.d.ts`.
- State: Zustand with `persist` middleware.
- Icons: `lucide-react`; conditional classes via `clsx`.
- Build warning expected: Monaco bundle is large; Vite may warn chunk >500 kB.