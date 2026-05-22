import { codeLines, englishDev, vimCommandLines, vimTokens } from './corpus'

export type TypingLevel = {
  id: string
  order: number
  title: string
  subtitle: string
  targetWpm: number
  samples: string[]
}

const repeat = (tokens: string[]) => tokens.join(' ')

export const typingLevels: TypingLevel[] = [
  {
    id: 'home-row',
    order: 1,
    title: 'Home row',
    subtitle: 'Build anchor fingers on asdf jkl;',
    targetWpm: 12,
    samples: ['asdf jkl; asdf jkl;', 'sad flask; dad asks;', 'fall salad; ask dad;'],
  },
  {
    id: 'top-row',
    order: 2,
    title: 'Top row',
    subtitle: 'Add qwerty uiop without leaving rhythm.',
    targetWpm: 14,
    samples: ['qwerty uiop qwerty uiop', 'type query output route', 'power write quote retry'],
  },
  {
    id: 'bottom-row',
    order: 3,
    title: 'Bottom row',
    subtitle: 'Reach zxcvb nm,./ with controlled movement.',
    targetWpm: 16,
    samples: ['zxcvb nm,./ zxcvb nm,./', 'move branch comma value.', 'vim can map buffer.'],
  },
  {
    id: 'shift-capitals',
    order: 4,
    title: 'Shift and capitals',
    subtitle: 'Practice names, types, and command labels.',
    targetWpm: 18,
    samples: ['User Profile Settings', 'Result Error Promise', 'Normal Insert Visual Command'],
  },
  {
    id: 'symbols',
    order: 5,
    title: 'Numbers and symbols',
    subtitle: 'Code punctuation for JavaScript and Vim commands.',
    targetWpm: 18,
    samples: ['= + - * / { } ( ) [ ] ; , .', 'items[0] = value + 1;', 'map((x) => x.id);'],
  },
  {
    id: 'dev-english',
    order: 6,
    title: 'Developer English',
    subtitle: 'English vocabulary tuned for everyday coding.',
    targetWpm: 22,
    samples: [repeat(englishDev.slice(0, 10)), repeat(englishDev.slice(10, 20)), repeat(englishDev.slice(20))],
  },
  {
    id: 'code-lines',
    order: 7,
    title: 'Code lines',
    subtitle: 'Realistic TypeScript and React fragments.',
    targetWpm: 24,
    samples: codeLines,
  },
  {
    id: 'vim-commands',
    order: 8,
    title: 'Vim commands',
    subtitle: 'Type command tokens from the Vim trainer.',
    targetWpm: 24,
    samples: [repeat(vimTokens.slice(0, 16)), repeat(vimTokens.slice(16, 32)), ...vimCommandLines.slice(0, 2)],
  },
  {
    id: 'vim-sequences',
    order: 9,
    title: 'Vim sequences',
    subtitle: 'Longer command strings and command-line patterns.',
    targetWpm: 26,
    samples: vimCommandLines,
  },
  {
    id: 'mixed-flow',
    order: 10,
    title: 'Mixed dev and Vim flow',
    subtitle: 'English, code tokens, and Vim commands in one pass.',
    targetWpm: 28,
    samples: [
      `${repeat(englishDev.slice(0, 8))} ${vimCommandLines[0]}`,
      `${codeLines[0]} ${vimCommandLines[2]}`,
      `${repeat(englishDev.slice(8, 16))} ${codeLines[1]}`,
    ],
  },
]

export function getTypingLevel(id: string) {
  return typingLevels.find((level) => level.id === id)
}
