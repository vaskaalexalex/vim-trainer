export type CursorPosition = [line: number, column: number]

export type KeyBinding = {
  key: string
  desc: string
  mnemonic?: string
  category: 'mode' | 'navigation' | 'edit' | 'operator' | 'search' | 'vscode'
}

export type Drill = {
  id: string
  title: string
  prompt: string
  startText: string
  startCursor: CursorPosition
  targetText: string
  targetCursor?: CursorPosition
  maxKeystrokes?: number
  hint?: string
  mnemonic?: string
}

export type Lesson = {
  day: number
  topic: string
  newKeys: KeyBinding[]
  reviewFromDays: number[]
  theoryMd: string
  drills: Drill[]
}

const poem = `alpha beta gamma
delta echo foxtrot
hotel india juliet
kilo lima mike`

const notes = `todo: learn vim
todo: move fast
todo: edit with intent`

const code = `function greet(name) {
  const message = "hello, " + name;
  return message;
}`

const json = `{
  "mode": "normal",
  "speed": "calm",
  "goal": "memory"
}`

function drill(
  id: string,
  title: string,
  prompt: string,
  startText: string,
  targetText: string,
  options: Partial<Drill> = {},
): Drill {
  return {
    id,
    title,
    prompt,
    startText,
    startCursor: [0, 0],
    targetText,
    ...options,
  }
}

function key(
  value: string,
  desc: string,
  category: KeyBinding['category'],
  mnemonic?: string,
): KeyBinding {
  return { key: value, desc, category, mnemonic }
}

function theory(topic: string, lines: string[]) {
  return [`### ${topic}`, ...lines].join('\n')
}

export const lessons: Lesson[] = [
  {
    day: 1,
    topic: 'Режимы: Normal, Insert, Command',
    reviewFromDays: [],
    newKeys: [
      key('Esc', 'вернуться в Normal mode', 'mode', 'Esc = домой'),
      key('i', 'insert before cursor', 'mode', 'insert'),
      key('a', 'append after cursor', 'mode', 'append'),
      key(':w', 'write/save', 'mode', 'write'),
      key(':q', 'quit', 'mode', 'quit'),
    ],
    theoryMd: theory('День 1: режимы', [
      'Vim живёт вокруг Normal mode. Текст вводишь в Insert, команды даёшь из Normal.',
      'Мнемоника: `Esc` — домой. Если потерялся, жми `Esc` и думай дальше.',
    ]),
    drills: [
      drill('d1-i', 'Вставь слово', 'Нажми `i`, добавь `vim ` перед строкой, вернись через `Esc`.', 'trainer', 'vim trainer', {
        maxKeystrokes: 9,
        hint: 'i vim Space Esc',
      }),
      drill('d1-a', 'Добавь справа', 'Нажми `A`, добавь `!`, вернись через `Esc`.', 'hello', 'hello!', {
        maxKeystrokes: 4,
        hint: 'A ! Esc',
      }),
      drill('d1-mode', 'Почувствуй Normal', 'Добавь новую мысль после слова.', 'normal', 'normal mode', {
        hint: 'A Space mode Esc',
      }),
    ],
  },
  {
    day: 2,
    topic: 'Навигация hjkl',
    reviewFromDays: [1],
    newKeys: [
      key('h', 'left', 'navigation', 'h стоит левее l'),
      key('j', 'down', 'navigation', 'j похожа на крюк вниз'),
      key('k', 'up', 'navigation', 'k тянет вверх'),
      key('l', 'right', 'navigation', 'l = last/right'),
    ],
    theoryMd: theory('День 2: hjkl', [
      'Не тянись к стрелкам. `h j k l` держат пальцы в home row.',
      'Каждый drill просит двигаться в Normal mode, потом точечно менять текст.',
    ]),
    drills: [
      drill('d2-left-right', 'Переход внутри строки', 'Доберись до `beta` и замени на `BETA`.', poem, poem.replace('beta', 'BETA'), {
        startCursor: [0, 0],
        hint: 'Используй l или w, потом cw.',
      }),
      drill('d2-down', 'Переход вниз', 'Поменяй `hotel` на `HOTEL`.', poem, poem.replace('hotel', 'HOTEL'), {
        hint: 'j вниз, потом движение по строке.',
      }),
      drill('d2-review-insert', 'Review D1', 'Добавь `!` в конец первой строки.', poem, poem.replace('gamma', 'gamma!'), {
        hint: 'A ! Esc',
      }),
    ],
  },
  {
    day: 3,
    topic: 'Открытие строк и края строки',
    reviewFromDays: [1, 2],
    newKeys: [
      key('o', 'open line below', 'edit', 'open below'),
      key('O', 'open line above', 'edit', 'Open above'),
      key('I', 'insert at first non-blank', 'mode', 'Insert big = start'),
      key('A', 'append at line end', 'mode', 'Append big = end'),
    ],
    theoryMd: theory('День 3: o/O/I/A', [
      '`o` и `O` создают строку и сразу дают Insert.',
      '`I` и `A` прыгают к краям строки без лишних движений.',
    ]),
    drills: [
      drill('d3-open-below', 'Новая строка снизу', 'После первой строки добавь `remember Esc`.', 'start\nfinish', 'start\nremember Esc\nfinish', {
        hint: 'o remember Esc Esc',
      }),
      drill('d3-open-above', 'Новая строка сверху', 'Перед `finish` добавь `almost`.', 'start\nfinish', 'start\nalmost\nfinish', {
        startCursor: [1, 0],
        hint: 'O almost Esc',
      }),
      drill('d3-edges', 'Края строки', 'Добавь `# ` в начало и `!` в конец.', 'vim mode', '# vim mode!', {
        hint: 'I # Space Esc A ! Esc',
      }),
    ],
  },
  {
    day: 4,
    topic: 'Слова: w b e ge',
    reviewFromDays: [2, 3],
    newKeys: [
      key('w', 'next word start', 'navigation', 'word'),
      key('b', 'previous word start', 'navigation', 'back'),
      key('e', 'word end', 'navigation', 'end'),
      key('ge', 'previous word end', 'navigation', 'go end назад'),
    ],
    theoryMd: theory('День 4: word motions', [
      'Vim быстрее, когда думаешь словами, не символами.',
      'Оператор + motion появится позже, но движения нужно набить сейчас.',
    ]),
    drills: [
      drill('d4-word-change', 'Замени слово', 'Замени `echo` на `ECHO`.', poem, poem.replace('echo', 'ECHO'), {
        hint: 'j w cw ECHO Esc',
      }),
      drill('d4-end', 'Конец слова', 'Добавь `!` после `alpha`.', poem, poem.replace('alpha', 'alpha!'), {
        hint: 'e a ! Esc',
      }),
      drill('d4-review-o', 'Review D3', 'Добавь строку `daily` в конец.', 'one\ntwo', 'one\ntwo\ndaily', {
        startCursor: [1, 0],
        hint: 'o daily Esc',
      }),
    ],
  },
  {
    day: 5,
    topic: 'Строка: 0 ^ $',
    reviewFromDays: [3, 4],
    newKeys: [
      key('0', 'absolute line start', 'navigation', 'ноль = самое начало'),
      key('^', 'first non-blank char', 'navigation', 'caret указывает на текст'),
      key('$', 'line end', 'navigation', '$ = конец строки'),
    ],
    theoryMd: theory('День 5: движения по строке', [
      '`0`, `^`, `$` убирают микродвижения по символам.',
      'Отрабатывай их перед `i`, `a`, `x`, `d`.',
    ]),
    drills: [
      drill('d5-line-end', 'В конец строки', 'Добавь `;` в конец второй строки.', poem, poem.replace('foxtrot', 'foxtrot;'), {
        startCursor: [1, 0],
        hint: '$ a ; Esc',
      }),
      drill('d5-line-start', 'В начало строки', 'Добавь `> ` перед `delta`.', poem, poem.replace('delta', '> delta'), {
        startCursor: [1, 9],
        hint: '0 i > Space Esc',
      }),
      drill('d5-review-word', 'Review D4', 'Поменяй `lima` на `LIMA`.', poem, poem.replace('lima', 'LIMA'), {
        startCursor: [3, 0],
        hint: 'w cw LIMA Esc',
      }),
    ],
  },
  {
    day: 6,
    topic: 'Файл: gg G Ctrl-d/u/f/b',
    reviewFromDays: [4, 5],
    newKeys: [
      key('gg', 'top of file', 'navigation', 'go go top'),
      key('G', 'bottom of file or line by count', 'navigation', 'Giant jump'),
      key('Ctrl-d', 'half page down', 'navigation', 'down'),
      key('Ctrl-u', 'half page up', 'navigation', 'up'),
      key('Ctrl-f', 'page forward', 'navigation', 'forward'),
      key('Ctrl-b', 'page back', 'navigation', 'back'),
    ],
    theoryMd: theory('День 6: большие прыжки', [
      'Vim навигация масштабируется: символы, слова, строки, файл.',
      '`gg` и `G` — якоря для длинных файлов.',
    ]),
    drills: [
      drill('d6-bottom', 'Прыжок вниз', 'На последней строке добавь `!`.', poem, poem.replace('mike', 'mike!'), {
        hint: 'G A ! Esc',
      }),
      drill('d6-top', 'Прыжок вверх', 'В начало первой строки добавь `TOP: `.', poem, `TOP: ${poem}`, {
        startCursor: [3, 0],
        hint: 'gg I TOP: Space Esc',
      }),
      drill('d6-review-line', 'Review D5', 'Добавь `.` в конец первой строки.', poem, poem.replace('gamma', 'gamma.'), {
        hint: '$ a . Esc',
      }),
    ],
  },
  {
    day: 7,
    topic: 'Удаление: x X dd D dw db',
    reviewFromDays: [4, 5, 6],
    newKeys: [
      key('x', 'delete char under cursor', 'edit', 'x вычёркивает'),
      key('X', 'delete char before cursor', 'edit', 'Backspace-like'),
      key('dd', 'delete line', 'operator', 'delete delete'),
      key('D', 'delete to line end', 'operator', 'Delete tail'),
      key('dw', 'delete word', 'operator', 'delete word'),
      key('db', 'delete previous word', 'operator', 'delete back'),
    ],
    theoryMd: theory('День 7: delete + motion', [
      '`d` принимает движение: `dw`, `d$`, `dG`.',
      '`dd` — строка целиком, потому что движение повторено.',
    ]),
    drills: [
      drill('d7-x', 'Удалить символ', 'Удали лишний `x`.', 'vxim', 'vim', {
        startCursor: [0, 1],
        maxKeystrokes: 1,
        hint: 'x',
      }),
      drill('d7-dd', 'Удалить строку', 'Удали среднюю строку.', 'keep\nremove me\nkeep too', 'keep\nkeep too', {
        startCursor: [1, 0],
        maxKeystrokes: 2,
        hint: 'dd',
      }),
      drill('d7-dw', 'Удалить слово', 'Удали `slow`.', 'vim slow fast', 'vim fast', {
        startCursor: [0, 4],
        hint: 'dw',
      }),
      drill('d7-review-gg', 'Review D6', 'Удали последнюю строку.', poem, poem.split('\n').slice(0, 3).join('\n'), {
        hint: 'G dd',
      }),
    ],
  },
  {
    day: 8,
    topic: 'Yank/Paste: yy y$ p P',
    reviewFromDays: [5, 6, 7],
    newKeys: [
      key('yy', 'yank line', 'operator', 'yank yank'),
      key('y$', 'yank to line end', 'operator', 'yank tail'),
      key('p', 'paste after/below', 'edit', 'put after'),
      key('P', 'paste before/above', 'edit', 'Put before'),
    ],
    theoryMd: theory('День 8: копирование', [
      '`y` работает как `d`: оператор + motion.',
      '`p` кладёт после курсора или ниже строки; `P` — до.',
    ]),
    drills: [
      drill('d8-yy-p', 'Дублируй строку', 'Скопируй первую строку под неё.', 'copy me\nfinish', 'copy me\ncopy me\nfinish', {
        hint: 'yy p',
      }),
      drill('d8-P', 'Вставь выше', 'Скопируй `header` выше `body`.', 'header\nbody', 'header\nheader\nbody', {
        startCursor: [0, 0],
        hint: 'yy j P',
      }),
      drill('d8-review-delete', 'Review D7', 'Удали `todo: move fast`.', notes, 'todo: learn vim\ntodo: edit with intent', {
        startCursor: [1, 0],
        hint: 'dd',
      }),
    ],
  },
  {
    day: 9,
    topic: 'Undo, redo, dot repeat',
    reviewFromDays: [6, 7, 8],
    newKeys: [
      key('u', 'undo', 'edit', 'undo'),
      key('Ctrl-r', 'redo', 'edit', 'redo'),
      key('.', 'repeat last change', 'edit', 'точка повторяет точку действия'),
    ],
    theoryMd: theory('День 9: повторяемость', [
      '`u` даёт смелость экспериментировать.',
      '`.` — суперсила Vim: сделай изменение один раз, повтори в других местах.',
    ]),
    drills: [
      drill('d9-dot', 'Повтори изменение', 'Добавь `!` к каждой строке.', 'one\ntwo\nthree', 'one!\ntwo!\nthree!', {
        hint: 'A ! Esc j . j .',
      }),
      drill('d9-undo-redo', 'Undo/redo mental model', 'Исправь строку на `safe edit`.', 'safe edits', 'safe edit', {
        hint: '$ x или cw.',
      }),
      drill('d9-review-paste', 'Review D8', 'Дублируй `todo: learn vim`.', notes, 'todo: learn vim\ntodo: learn vim\ntodo: move fast\ntodo: edit with intent', {
        hint: 'yy p',
      }),
    ],
  },
  {
    day: 10,
    topic: 'Counts: 3w 5j 10dd',
    reviewFromDays: [7, 8, 9],
    newKeys: [
      key('{n}w', 'move n words', 'navigation', 'число умножает motion'),
      key('{n}j', 'move n lines down', 'navigation', 'count before motion'),
      key('{n}dd', 'delete n lines', 'operator', 'count before operator'),
    ],
    theoryMd: theory('День 10: counts', [
      'Vim-команды складываются: число + оператор + движение.',
      '`3w` не быстрее трёх `w` по времени обучения, но быстрее по мышлению.',
    ]),
    drills: [
      drill('d10-3w', 'Три слова вперёд', 'Поменяй четвёртое слово на `DONE`.', 'one two three four five', 'one two three DONE five', {
        hint: '3w cw DONE Esc',
      }),
      drill('d10-2dd', 'Удалить две строки', 'Удали две средние строки.', 'keep\nremove 1\nremove 2\nkeep', 'keep\nkeep', {
        startCursor: [1, 0],
        hint: '2dd',
      }),
      drill('d10-review-dot', 'Review D9', 'Добавь `;` к двум строкам через dot.', 'a\nb', 'a;\nb;', {
        hint: 'A ; Esc j .',
      }),
    ],
  },
  {
    day: 11,
    topic: 'Change: c cw cc C s S',
    reviewFromDays: [8, 9, 10],
    newKeys: [
      key('c', 'change operator', 'operator', 'change = delete + insert'),
      key('cw', 'change word', 'operator', 'change word'),
      key('cc', 'change whole line', 'operator', 'change change'),
      key('C', 'change to line end', 'operator', 'Change tail'),
      key('s', 'substitute char', 'edit', 'substitute'),
      key('S', 'substitute line', 'edit', 'Substitute line'),
    ],
    theoryMd: theory('День 11: change', [
      '`c` удаляет цель и сразу открывает Insert mode.',
      'Используй `cw` вместо `dw` + `i`: меньше шагов, меньше ошибок.',
    ]),
    drills: [
      drill('d11-cw', 'Change word', 'Замени `slow` на `swift`.', 'vim slow edit', 'vim swift edit', {
        startCursor: [0, 4],
        hint: 'cw swift Esc',
      }),
      drill('d11-cc', 'Change line', 'Замени вторую строку на `done`.', 'start\nworking\nfinish', 'start\ndone\nfinish', {
        startCursor: [1, 0],
        hint: 'cc done Esc',
      }),
      drill('d11-review-count', 'Review D10', 'Замени третье слово.', 'red green blue yellow', 'red green cyan yellow', {
        hint: '2w cw cyan Esc',
      }),
    ],
  },
  {
    day: 12,
    topic: 'Review week 1: boss drill',
    reviewFromDays: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    newKeys: [key('mix', 'режимы, motions, delete/yank/change', 'edit', 'собирай команды как LEGO')],
    theoryMd: theory('День 12: закрепление', [
      'Нет новых клавиш. Цель — собрать скорость из уже изученного.',
      'Старайся проговаривать формулу: оператор + motion + count.',
    ]),
    drills: [
      drill('d12-1', 'Boss 1', 'Приведи список к target.', 'one\ntwo\nthree', 'one!\nTWO\nthree', {
        hint: 'A ! Esc j cc TWO Esc',
      }),
      drill('d12-2', 'Boss 2', 'Удалить мусор и дублировать нужное.', 'keep\ntrash\ncopy', 'keep\ncopy\ncopy', {
        startCursor: [1, 0],
        hint: 'dd yy p',
      }),
      drill('d12-3', 'Boss 3', 'Исправить три слова.', 'vim is slow', 'vim is fast!', {
        hint: '2w cw fast Esc A ! Esc',
      }),
      drill('d12-4', 'Boss 4', 'Оставить две строки.', 'a\nb\nc\nd', 'a\nd', {
        startCursor: [1, 0],
        hint: '2dd',
      }),
    ],
  },
]

const laterLessons: Lesson[] = [
  {
    day: 13,
    topic: 'Text objects: iw aw i" a" i( a( ip ap',
    reviewFromDays: [7, 10, 11],
    newKeys: [
      key('iw', 'inner word', 'operator', 'inside word'),
      key('aw', 'around word', 'operator', 'around word включает пробел'),
      key('i"', 'inside quotes', 'operator', 'inside quotes'),
      key('a(', 'around parens', 'operator', 'around parens'),
      key('ip', 'inside paragraph', 'operator', 'inside paragraph'),
    ],
    theoryMd: theory('День 13: text objects', [
      'Text object описывает объект текста, не путь к нему.',
      '`ci"` = change inside quotes: думай на уровне смысла.',
    ]),
    drills: [
      drill('d13-ciw', 'Inner word', 'Замени слово под курсором на `fast`.', 'vim slow mode', 'vim fast mode', {
        startCursor: [0, 4],
        hint: 'ciw fast Esc',
      }),
      drill('d13-quotes', 'Inside quotes', 'Замени содержимое кавычек на `normal`.', 'mode = "insert"', 'mode = "normal"', {
        startCursor: [0, 8],
        hint: 'ci" normal Esc',
      }),
      drill('d13-review-cw', 'Review D11', 'Замени `beta` на `BETA`.', poem, poem.replace('beta', 'BETA'), {
        hint: 'w cw BETA Esc',
      }),
    ],
  },
  {
    day: 14,
    topic: 'Operators + text objects',
    reviewFromDays: [11, 12, 13],
    newKeys: [
      key('ci"', 'change inside quotes', 'operator', 'change inside quotes'),
      key('da(', 'delete around parentheses', 'operator', 'delete around parens'),
      key('yi]', 'yank inside brackets', 'operator', 'yank inside brackets'),
      key('dap', 'delete around paragraph', 'operator', 'delete around paragraph'),
    ],
    theoryMd: theory('День 14: формула operator + object', [
      'Главная формула: `оператор` + `inside/around` + `объект`.',
      'Это делает Vim мнемоничным: команда читается как короткая фраза.',
    ]),
    drills: [
      drill('d14-ciquote', 'Change quotes', 'Поменяй `"hello"` на `"hi"`.', 'say("hello")', 'say("hi")', {
        startCursor: [0, 5],
        hint: 'ci" hi Esc',
      }),
      drill('d14-da', 'Delete around parens', 'Удали аргументы вместе со скобками.', 'call(debug)', 'call', {
        startCursor: [0, 5],
        hint: 'da(',
      }),
      drill('d14-review-iw', 'Review D13', 'Замени слово под курсором.', 'target old value', 'target new value', {
        startCursor: [0, 7],
        hint: 'ciw new Esc',
      }),
    ],
  },
  {
    day: 15,
    topic: 'Search: / ? n N * #',
    reviewFromDays: [10, 13, 14],
    newKeys: [
      key('/', 'search forward', 'search', 'slash режет вперёд'),
      key('?', 'search backward', 'search', 'вопрос назад'),
      key('n', 'next search result', 'search', 'next'),
      key('N', 'previous search result', 'search', 'Next reversed'),
      key('*', 'search word under cursor forward', 'search', 'звезда подсвечивает слово'),
      key('#', 'search word under cursor backward', 'search', 'hash назад'),
    ],
    theoryMd: theory('День 15: поиск', [
      'Поиск — навигация по смыслу, не по координатам.',
      'После `/word` используй `n` и `N`, чтобы не печатать заново.',
    ]),
    drills: [
      drill('d15-search', 'Search replace by hand', 'Найди `todo` и замени первое на `done`.', notes, notes.replace('todo', 'done'), {
        hint: '/todo Enter cw done Esc',
      }),
      drill('d15-next', 'Next result', 'Поменяй второй `todo` на `done`.', notes, 'todo: learn vim\ndone: move fast\ntodo: edit with intent', {
        hint: '/todo Enter n cw done Esc',
      }),
      drill('d15-review-object', 'Review D14', 'Поменяй текст в кавычках.', 'key = "old"', 'key = "new"', {
        startCursor: [0, 7],
        hint: 'ci" new Esc',
      }),
    ],
  },
  {
    day: 16,
    topic: 'Char motions: f F t T ; ,',
    reviewFromDays: [13, 14, 15],
    newKeys: [
      key('f{char}', 'find char forward', 'navigation', 'find'),
      key('F{char}', 'find char backward', 'navigation', 'Find back'),
      key('t{char}', 'till char forward', 'navigation', 'till'),
      key('T{char}', 'till char backward', 'navigation', 'Till back'),
      key(';', 'repeat char search', 'navigation', 'semicolon продолжает'),
      key(',', 'repeat char search reversed', 'navigation', 'comma назад'),
    ],
    theoryMd: theory('День 16: символы в строке', [
      '`f` и `t` — быстрые прыжки внутри строки.',
      '`dt,` значит delete till comma: читается как команда на английском.',
    ]),
    drills: [
      drill('d16-f', 'Find char', 'Замени `gamma` на `G`.', 'alpha, beta, gamma', 'alpha, beta, G', {
        hint: 'fg cw G Esc',
      }),
      drill('d16-t', 'Till comma', 'Удали всё до первой запятой, оставив запятую.', 'alpha, beta, gamma', ', beta, gamma', {
        hint: 'dt,',
      }),
      drill('d16-review-search', 'Review D15', 'Найди `goal` и измени значение.', json, json.replace('"memory"', '"speed"'), {
        hint: '/goal Enter f" l ci" speed Esc',
      }),
    ],
  },
  {
    day: 17,
    topic: 'Visual: v V Ctrl-v o gv',
    reviewFromDays: [14, 15, 16],
    newKeys: [
      key('v', 'charwise visual', 'mode', 'visual char'),
      key('V', 'linewise visual', 'mode', 'Visual line'),
      key('Ctrl-v', 'block visual', 'mode', 'block visual'),
      key('o', 'swap visual selection end', 'mode', 'opposite end'),
      key('gv', 'reselect last visual selection', 'mode', 'go visual'),
    ],
    theoryMd: theory('День 17: Visual mode', [
      'Visual полезен для обучения и редких точных выделений.',
      'Но часто operator + motion быстрее: `dip` вместо visual-select paragraph.',
    ]),
    drills: [
      drill('d17-v', 'Visual delete', 'Удали `beta `.', 'alpha beta gamma', 'alpha gamma', {
        hint: 'w v e x или daw',
      }),
      drill('d17-V', 'Line visual', 'Удалить две строки через line visual или count.', 'keep\nremove\nremove\nkeep', 'keep\nkeep', {
        startCursor: [1, 0],
        hint: 'V j d или 2dd',
      }),
      drill('d17-review-t', 'Review D16', 'Удали хвост после `:`.', 'mode: insert', 'mode:', {
        hint: 'f: l D',
      }),
    ],
  },
  {
    day: 18,
    topic: 'Indent and format: > < = gq',
    reviewFromDays: [15, 16, 17],
    newKeys: [
      key('>', 'indent right', 'operator', 'стрелка вправо'),
      key('<', 'indent left', 'operator', 'стрелка влево'),
      key('=', 'auto indent', 'operator', 'equals = выровнять'),
      key('gq', 'format text', 'operator', 'go quote/format'),
    ],
    theoryMd: theory('День 18: отступы', [
      '`>>` и `<<` двигают текущую строку.',
      '`=ap` выравнивает абзац, если редактор умеет форматировать язык.',
    ]),
    drills: [
      drill('d18-indent', 'Indent line', 'Добавь два пробела перед второй строкой.', 'if true:\nreturn ok', 'if true:\n  return ok', {
        startCursor: [1, 0],
        hint: 'I Space Space Esc',
      }),
      drill('d18-format-lite', 'Manual format fallback', 'Приведи отступ блока к target.', 'function x() {\nreturn 1\n}', 'function x() {\n  return 1\n}', {
        startCursor: [1, 0],
        hint: 'I two spaces Esc',
      }),
      drill('d18-review-visual', 'Review D17', 'Удалить строку `remove`.', 'keep\nremove\nkeep', 'keep\nkeep', {
        startCursor: [1, 0],
        hint: 'V d или dd',
      }),
    ],
  },
  {
    day: 19,
    topic: 'Review week 2: text objects, search, visual',
    reviewFromDays: [13, 14, 15, 16, 17, 18],
    newKeys: [key('mix-2', 'объекты, поиск, char motions, visual', 'operator', 'ищи смысл, меняй объект')],
    theoryMd: theory('День 19: закрепление', [
      'Нет новых клавиш. Смешиваем text objects, search и движения по символам.',
    ]),
    drills: [
      drill('d19-1', 'Boss 1', 'Поменяй строку в кавычках.', code, code.replace('"hello, "', '"hi, "'), {
        startCursor: [1, 19],
        hint: 'ci" hi, Space Esc',
      }),
      drill('d19-2', 'Boss 2', 'Удалить средние две строки.', 'a\nb\nc\nd', 'a\nd', {
        startCursor: [1, 0],
        hint: '2dd',
      }),
      drill('d19-3', 'Boss 3', 'Найди `goal`, замени value.', json, json.replace('"memory"', '"habit"'), {
        hint: '/goal Enter f" l ci" habit Esc',
      }),
    ],
  },
  {
    day: 20,
    topic: 'Marks and jumps: m, `, Ctrl-o, Ctrl-i',
    reviewFromDays: [15, 16, 19],
    newKeys: [
      key('m{a-z}', 'set mark', 'navigation', 'mark'),
      key('`{a-z}', 'jump to exact mark', 'navigation', 'backtick точный'),
      key("'{a-z}", 'jump to mark line', 'navigation', 'quote to line'),
      key('Ctrl-o', 'older jump', 'navigation', 'out/back'),
      key('Ctrl-i', 'newer jump', 'navigation', 'in/forward'),
    ],
    theoryMd: theory('День 20: marks', [
      'Marks — закладки внутри файла. Jumps — история перемещений.',
      'В VSCode-Vim `Ctrl-o`/`Ctrl-i` особенно полезны после `gd`, поиска и jump-to-symbol.',
    ]),
    drills: [
      drill('d20-mark-sim', 'Mark mental drill', 'Добавь `START ` в начало и ` END` в конец.', poem, `START ${poem} END`, {
        hint: 'gg I START Space Esc G A Space END Esc',
      }),
      drill('d20-jump', 'Jump back shape', 'Измени верх и низ файла.', 'top\nmiddle\nbottom', 'TOP\nmiddle\nBOTTOM', {
        hint: 'gg cc TOP Esc G cc BOTTOM Esc',
      }),
      drill('d20-review-search', 'Review D15', 'Найди второе todo.', notes, 'todo: learn vim\ndone: move fast\ntodo: edit with intent', {
        hint: '/todo Enter n cw done Esc',
      }),
    ],
  },
  {
    day: 21,
    topic: 'Registers: "0 "+ :reg',
    reviewFromDays: [8, 13, 20],
    newKeys: [
      key('"{r}y', 'yank to register', 'operator', 'register before yank'),
      key('"{r}p', 'paste from register', 'edit', 'register before paste'),
      key(':reg', 'show registers', 'mode', 'registers'),
      key('"0', 'last yank register', 'edit', 'zero = clean yank'),
      key('"+', 'system clipboard', 'vscode', 'plus = clipboard'),
    ],
    theoryMd: theory('День 21: registers', [
      'Registers нужны, когда обычный paste затёрт удалением.',
      '`"0p` часто спасает: вставляет последний yank, не последний delete.',
    ]),
    drills: [
      drill('d21-reg-shape', 'Register idea', 'Скопируй `alpha` в конец.', 'alpha beta', 'alpha beta alpha', {
        hint: 'yiw A Space Esc p или yw $ p',
      }),
      drill('d21-clipboard', 'Clipboard note', 'Добавь строку `clipboard uses "+`.', 'registers', 'registers\nclipboard uses "+', {
        hint: 'o clipboard uses "+ Esc',
      }),
      drill('d21-review-yank', 'Review D8', 'Дублируй первую строку.', 'copy\nnext', 'copy\ncopy\nnext', {
        hint: 'yy p',
      }),
    ],
  },
  {
    day: 22,
    topic: 'Macros: q @ @@',
    reviewFromDays: [9, 10, 21],
    newKeys: [
      key('q{r}', 'start/stop recording macro', 'edit', 'queue recording'),
      key('@{r}', 'play macro', 'edit', 'at register'),
      key('@@', 'repeat last macro', 'edit', 'again last macro'),
    ],
    theoryMd: theory('День 22: macros', [
      'Macro — записанная серия команд Normal/Insert.',
      'Тренажёр проверяет результат буфера; записывай macro в Cursor и смотри эффект.',
    ]),
    drills: [
      drill('d22-macro-shape', 'Macro-like repeat', 'Добавь `;` к каждой строке.', 'a\nb\nc', 'a;\nb;\nc;', {
        hint: 'A ; Esc j . j . или macro qaA;Escjq2@a',
      }),
      drill('d22-numbered', 'Repeat edit', 'Префиксни строки `item: `.', 'one\ntwo\nthree', 'item: one\nitem: two\nitem: three', {
        hint: 'I item: Space Esc j . j .',
      }),
      drill('d22-review-dot', 'Review D9', 'Используй dot repeat.', 'x\ny', 'x!\ny!', {
        hint: 'A ! Esc j .',
      }),
    ],
  },
  {
    day: 23,
    topic: 'Substitute: :s and ranges',
    reviewFromDays: [15, 19, 22],
    newKeys: [
      key(':s/a/b/g', 'substitute on current line', 'mode', 'substitute'),
      key(':%s/a/b/g', 'substitute in whole file', 'mode', 'percent = all'),
      key('c', 'confirm substitute flag', 'mode', 'confirm'),
      key('gI', 'global + ignore case flags', 'mode', 'global ignore'),
    ],
    theoryMd: theory('День 23: substitute', [
      '`:%s/old/new/g` — массовая замена.',
      'Добавь `c`, если хочешь подтверждать каждую замену.',
    ]),
    drills: [
      drill('d23-percent', 'Global substitute', 'Замени все `todo` на `done`.', notes, notes.split('todo').join('done'), {
        hint: ':%s/todo/done/g Enter',
      }),
      drill('d23-line', 'Line substitute', 'Замени `beta` на `BETA` только в первой строке.', 'alpha beta\nbeta gamma', 'alpha BETA\nbeta gamma', {
        hint: ':s/beta/BETA/ Enter',
      }),
      drill('d23-review-search', 'Review D15', 'Поменяй второй todo руками.', notes, 'todo: learn vim\ndone: move fast\ntodo: edit with intent', {
        hint: '/todo Enter n cw done Esc',
      }),
    ],
  },
  {
    day: 24,
    topic: 'Windows in VSCode-Vim: Ctrl-w',
    reviewFromDays: [20, 21, 23],
    newKeys: [
      key('Ctrl-w s', 'split horizontal', 'vscode', 'window split'),
      key('Ctrl-w v', 'split vertical', 'vscode', 'vertical'),
      key('Ctrl-w h/j/k/l', 'move between editor groups', 'vscode', 'hjkl for windows'),
      key('Ctrl-w c', 'close editor group', 'vscode', 'close'),
    ],
    theoryMd: theory('День 24: окна', [
      'В Cursor/VSCode Vim extension мапит window-команды на editor groups.',
      'Внутри Monaco это не эмулируется, поэтому drills закрепляют лексику и базовые изменения.',
    ]),
    drills: [
      drill('d24-note', 'Window cheat note', 'Добавь строку `Ctrl-w v splits vertical`.', 'window commands', 'window commands\nCtrl-w v splits vertical', {
        hint: 'o Ctrl-w v splits vertical Esc',
      }),
      drill('d24-hjkl', 'Window hjkl mnemonic', 'Запиши `h left l right`.', 'window nav', 'window nav\nh left l right', {
        hint: 'o h left l right Esc',
      }),
      drill('d24-review-sub', 'Review D23', 'Замени all `foo` на `bar`.', 'foo\nfoo', 'bar\nbar', {
        hint: ':%s/foo/bar/g Enter',
      }),
    ],
  },
  {
    day: 25,
    topic: 'VSCode-Vim: gd gr gh diagnostics leader',
    reviewFromDays: [20, 23, 24],
    newKeys: [
      key('gd', 'go to definition', 'vscode', 'go definition'),
      key('gr', 'references', 'vscode', 'go references'),
      key('gh', 'hover', 'vscode', 'go hover'),
      key(']d / [d', 'next/previous diagnostic', 'vscode', 'diagnostic brackets'),
      key('<leader>', 'custom prefix', 'vscode', 'leader opens your map'),
    ],
    theoryMd: theory('День 25: IDE-команды', [
      'VSCode-Vim связывает Vim motions с IDE actions.',
      'Leader обычно на `\\` или Space через `vim.leader` и keybindings.',
    ]),
    drills: [
      drill('d25-gd-note', 'Go definition note', 'Добавь заметку про `gd`.', 'vscode vim', 'vscode vim\ngd = go to definition', {
        hint: 'o gd = go to definition Esc',
      }),
      drill('d25-diagnostics', 'Diagnostics note', 'Добавь `]d next diagnostic`.', 'diagnostics', 'diagnostics\n]d next diagnostic', {
        hint: 'o ]d next diagnostic Esc',
      }),
      drill('d25-review-window', 'Review D24', 'Дублируй строку `Ctrl-w`.', 'Ctrl-w', 'Ctrl-w\nCtrl-w', {
        hint: 'yy p',
      }),
    ],
  },
  {
    day: 26,
    topic: 'EasyMotion style',
    reviewFromDays: [16, 20, 25],
    newKeys: [
      key('<leader><leader>s', 'jump by search labels when EasyMotion enabled', 'vscode', 'two leaders = leap'),
      key('<leader><leader>f', 'jump to char labels', 'vscode', 'find with labels'),
    ],
    theoryMd: theory('День 26: EasyMotion', [
      'EasyMotion в VSCode-Vim включается настройкой и даёт прыжки по экранным labels.',
      'В тренажёре держим мнемонику; практикуй в Cursor на реальном файле.',
    ]),
    drills: [
      drill('d26-easy-note', 'EasyMotion mnemonic', 'Запиши команду запуска.', 'jump labels', 'jump labels\n<leader><leader>s', {
        hint: 'o <leader><leader>s Esc',
      }),
      drill('d26-screen', 'Screen jump idea', 'Замени `far` на `near`.', 'near ... ... ... far', 'near ... ... ... near', {
        hint: '/far Enter cw near Esc',
      }),
      drill('d26-review-f', 'Review D16', 'Удали до `,`.', 'left, right', ', right', {
        hint: 'dt,',
      }),
    ],
  },
  {
    day: 27,
    topic: 'Multi-cursor in VSCode-Vim',
    reviewFromDays: [23, 25, 26],
    newKeys: [
      key('gb', 'add cursor at next match', 'vscode', 'go bigger selection'),
      key('gh', 'hover or selection helper by config', 'vscode', 'context-dependent'),
      key('Ctrl-n', 'multi-cursor next in VSCode contexts', 'vscode', 'next cursor'),
    ],
    theoryMd: theory('День 27: multi-cursor', [
      'Vim предпочитает `:s`, macro и text objects; VSCode даёт multi-cursor.',
      'Выбирай инструмент по задаче: массовая замена чаще `:%s`, разный ввод — multi-cursor.',
    ]),
    drills: [
      drill('d27-sub-vs-multi', 'Mass edit', 'Замени все `let` на `const`.', 'let a = 1\nlet b = 2', 'const a = 1\nconst b = 2', {
        hint: ':%s/let/const/g Enter',
      }),
      drill('d27-gb-note', 'gb note', 'Добавь `gb adds next match`.', 'multi cursor', 'multi cursor\ngb adds next match', {
        hint: 'o gb adds next match Esc',
      }),
      drill('d27-review-leader', 'Review D25', 'Запиши leader.', 'leader', 'leader\nspace or backslash', {
        hint: 'o space or backslash Esc',
      }),
    ],
  },
  {
    day: 28,
    topic: 'Command-line ranges: :g :norm',
    reviewFromDays: [22, 23, 27],
    newKeys: [
      key(':1,5d', 'delete line range', 'mode', 'range then command'),
      key(':g/pattern/d', 'delete matching lines', 'mode', 'global pattern delete'),
      key(':norm', 'run normal command over range', 'mode', 'normal over lines'),
    ],
    theoryMd: theory('День 28: командная строка', [
      'Command-line Vim — мощный batch-режим.',
      '`:g/todo/d` значит: для всех строк с todo выполнить delete.',
    ]),
    drills: [
      drill('d28-global-delete', 'Global delete', 'Удали строки с `debug`.', 'keep\ndebug: x\nkeep\ndebug: y', 'keep\nkeep', {
        hint: ':g/debug/d Enter',
      }),
      drill('d28-range', 'Range delete', 'Удали строки 2-3.', 'a\nb\nc\nd', 'a\nd', {
        hint: ':2,3d Enter',
      }),
      drill('d28-review-macro', 'Review D22', 'Добавь `;` к строкам.', 'a\nb', 'a;\nb;', {
        hint: 'A ; Esc j .',
      }),
    ],
  },
  {
    day: 29,
    topic: 'Review week 4: IDE + advanced',
    reviewFromDays: [20, 21, 22, 23, 24, 25, 26, 27, 28],
    newKeys: [key('mix-4', 'marks, registers, macros, substitute, VSCode-Vim', 'vscode', 'смешай редактор и IDE')],
    theoryMd: theory('День 29: закрепление продвинутого', [
      'Сегодня задача — понять, какой инструмент дешевле: repeat, macro, substitute, multi-cursor или IDE jump.',
    ]),
    drills: [
      drill('d29-1', 'Boss substitute', 'Все `old` заменить на `new`.', 'old a\nold b\nkeep', 'new a\nnew b\nkeep', {
        hint: ':%s/old/new/g Enter',
      }),
      drill('d29-2', 'Boss macro shape', 'Префиксни строки.', 'a\nb\nc', '- a\n- b\n- c', {
        hint: 'I - Space Esc j . j .',
      }),
      drill('d29-3', 'Boss object', 'Поменяй значение JSON.', json, json.replace('"calm"', '"fast"'), {
        hint: '/speed Enter f" l ci" fast Esc',
      }),
    ],
  },
  {
    day: 30,
    topic: 'Final exam: mixed drills',
    reviewFromDays: [1, 7, 13, 20, 25, 29],
    newKeys: [key('final', 'финальная смесь всех тем', 'edit', 'Normal mode first')],
    theoryMd: theory('День 30: экзамен', [
      'Финал: 15 минут без мыши. Сначала прочитай target, потом выбирай самый короткий Vim-путь.',
      'После экзамена составь личный набор: 10 команд, которые используешь каждый день.',
    ]),
    drills: [
      drill('d30-1', 'Final 1', 'Замени слово, добавь знак.', 'vim slow', 'vim fast!', {
        hint: 'w cw fast Esc A ! Esc',
      }),
      drill('d30-2', 'Final 2', 'Удалить matching lines.', 'keep\ntmp 1\nkeep\ntmp 2', 'keep\nkeep', {
        hint: ':g/tmp/d Enter',
      }),
      drill('d30-3', 'Final 3', 'Поменять текст в кавычках.', code, code.replace('"hello, "', '"good day, "'), {
        startCursor: [1, 19],
        hint: 'ci" good day, Space Esc',
      }),
      drill('d30-4', 'Final 4', 'Дублировать строку и поменять копию.', 'name: vim', 'name: vim\nname: cursor', {
        hint: 'yy p cw name Esc f: l cw cursor Esc',
      }),
      drill('d30-5', 'Final 5', 'Префикснуть строки.', 'one\ntwo\nthree', 'item one\nitem two\nitem three', {
        hint: 'I item Space Esc j . j .',
      }),
    ],
  },
]

lessons.push(...laterLessons)

export function getLesson(day: number) {
  return lessons.find((lesson) => lesson.day === day)
}

export function getAllKeys() {
  return lessons.flatMap((lesson) =>
    lesson.newKeys.map((binding) => ({ ...binding, day: lesson.day, topic: lesson.topic })),
  )
}
