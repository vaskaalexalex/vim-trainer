import type { CursorPosition, Drill } from '../data/lessons'

export type DrillCheck = {
  passed: boolean
  textOk: boolean
  cursorOk: boolean
  keyCountOk: boolean
}

export function checkDrill(
  buffer: string,
  cursor: CursorPosition,
  drill: Drill,
  keyCount: number,
): DrillCheck {
  const textOk = buffer === drill.targetText
  const cursorOk =
    !drill.targetCursor ||
    (cursor[0] === drill.targetCursor[0] && cursor[1] === drill.targetCursor[1])
  const keyCountOk = !drill.maxKeystrokes || keyCount <= drill.maxKeystrokes

  return {
    passed: textOk && cursorOk && keyCountOk,
    textOk,
    cursorOk,
    keyCountOk,
  }
}
