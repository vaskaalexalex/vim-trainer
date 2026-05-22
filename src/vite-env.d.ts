/// <reference types="vite/client" />

declare module 'monaco-vim' {
  export function initVimMode(
    editor: unknown,
    statusNode: HTMLElement | null,
  ): { dispose: () => void }
}
/// <reference types="vite/client" />
