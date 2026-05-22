# Vim Trainer

Интерактивный тренажёр для `vscodevim.vim` в Cursor/VSCode. Цель — за 30 дней
выучить режимы, навигацию, операторы, text objects, поиск, макросы и IDE-специфику
без мыши.

## Progress Sync

Прогресс хранится в Supabase и синхронизируется после входа по email/password.
Локальное хранилище используется только как кеш.

## Run

```bash
npm install
npm run dev
```

Открой `http://localhost:5173`.

## Scripts

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

## How It Works

- `src/data/lessons/index.ts` содержит 30 дней с theory, hotkeys, mnemonics и drills.
- `src/components/VimEditor.tsx` запускает Monaco Editor + `monaco-vim`.
- `src/components/DrillPanel.tsx` проверяет buffer, cursor и лимит keystrokes.
- `src/store/progress.ts` и `src/store/typing.ts` синхронизируют прогресс с Supabase.
- `/cheatsheet` показывает только hotkeys из открытых дней.

День N+1 открывается после 80% drill'ов дня N.

## Enable Vim In Cursor

1. Установи extension `vscodevim.vim`.
2. Включи Vim mode в настройках extension.
3. Для leader mappings можно добавить в `settings.json`:

```json
{
  "vim.leader": "<space>",
  "vim.normalModeKeyBindingsNonRecursive": [
    {
      "before": ["<leader>", "w"],
      "commands": ["workbench.action.files.save"]
    },
    {
      "before": ["<leader>", "p"],
      "commands": ["workbench.action.showCommands"]
    }
  ]
}
```

## VSCode-Vim vs Vim

- `gd`, `gr`, `gh`, `]d`, `[d` вызывают IDE actions, не чистый Vim.
- `Ctrl-w` работает с editor groups.
- `"+` использует системный clipboard.
- EasyMotion и multi-cursor зависят от настроек VSCode-Vim; тренажёр даёт mnemonics,
  а идеальную эмуляцию этих команд надо закреплять в Cursor.
