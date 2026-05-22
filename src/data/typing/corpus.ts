import { lessons } from '../lessons'

export const englishDev = [
  'function',
  'return',
  'const',
  'let',
  'async',
  'await',
  'import',
  'export',
  'class',
  'interface',
  'type',
  'component',
  'props',
  'state',
  'effect',
  'callback',
  'request',
  'response',
  'promise',
  'object',
  'array',
  'string',
  'number',
  'boolean',
  'error',
  'result',
  'handler',
  'render',
  'route',
  'store',
]

export const codeLines = [
  'const value = items.map((x) => x.id);',
  'if (!user) return null;',
  'export type Result = { ok: boolean };',
  'async function loadData() { return response.json(); }',
  'const next = previous.filter((item) => item.active);',
  'type Props = { title: string; count: number };',
  'return <button type="button">Save</button>;',
  'const isReady = status === "success";',
  'items.forEach((item) => console.log(item.name));',
  'throw new Error("missing config");',
]

export const vimTokens = Array.from(
  new Set([
    ...lessons.flatMap((lesson) => lesson.newKeys.map((binding) => binding.key)),
    'ciw',
    'cit',
    'yiw',
    'ggVGd',
    'ci"hello',
    'qaA;Esc',
    'q@a',
    ':wq',
    '/word',
    '?word',
  ]),
)

export const vimCommandLines = [
  'dd dw ciw cit yy yiw gg G',
  '<Esc> :w :q :wq /word ?word',
  'ggVGd ci"hello qaA;Esc q@a',
  ':%s/old/new/g',
  'f; ci( value )',
]

export const allTypingTokens = Array.from(
  new Set([...englishDev, ...vimTokens, ...codeLines.flatMap((line) => line.split(/\s+/))]),
)
