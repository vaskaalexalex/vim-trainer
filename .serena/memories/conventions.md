# Conventions

- Keep lesson content in typed data, not hardcoded in components.
- Cursor positions are 0-based `[line, column]` in app data; Monaco uses 1-based line/column, convert at editor boundary.
- A drill passes when buffer equals `targetText`, optional cursor equals `targetCursor`, and optional `maxKeystrokes` is not exceeded.
- Day unlock rule: day 1 always unlocked; later days need previous day completion >=80%.
- Components use Tailwind utility classes directly; dark theme is default.
- Use concise Russian lesson copy with exact Vim key notation in backticks.
- VSCode/Cursor-specific Vim commands use category `vscode` in lesson key data.