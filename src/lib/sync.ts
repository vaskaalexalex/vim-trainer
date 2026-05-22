import { supabase } from './supabase'

export type RemoteDrillResult = {
  passed: boolean
  keyCount: number
  completedAt: string
}

export type RemoteCharStat = {
  hits: number
  miss: number
  lastSeen: string
}

export type RemoteTokenStat = RemoteCharStat

export type RemoteLevelResult = {
  wpm: number
  accuracy: number
  passed: boolean
  completedAt: string
}

export async function fetchVimProgress(userId: string) {
  if (!supabase) return {}

  const { data, error } = await supabase
    .from('vim_drill_results')
    .select('drill_id, passed, key_count, completed_at')
    .eq('user_id', userId)

  if (error) throw error

  return Object.fromEntries(
    (data ?? []).map((row) => [
      row.drill_id,
      {
        passed: row.passed,
        keyCount: row.key_count,
        completedAt: row.completed_at,
      },
    ]),
  ) as Record<string, RemoteDrillResult>
}

export async function syncVimDrillResult(userId: string, drillId: string, result: RemoteDrillResult) {
  if (!supabase) return

  const { error } = await supabase.from('vim_drill_results').upsert({
    user_id: userId,
    drill_id: drillId,
    passed: result.passed,
    key_count: result.keyCount,
    completed_at: result.completedAt,
  })

  if (error) throw error
}

export async function syncAllVimProgress(
  userId: string,
  drillResults: Record<string, RemoteDrillResult>,
) {
  if (!supabase) return

  const rows = Object.entries(drillResults).map(([drillId, result]) => ({
    user_id: userId,
    drill_id: drillId,
    passed: result.passed,
    key_count: result.keyCount,
    completed_at: result.completedAt,
  }))

  if (!rows.length) return

  const { error } = await supabase.from('vim_drill_results').upsert(rows)
  if (error) throw error
}

export async function deleteVimDrillResult(userId: string, drillId: string) {
  if (!supabase) return

  const { error } = await supabase
    .from('vim_drill_results')
    .delete()
    .eq('user_id', userId)
    .eq('drill_id', drillId)

  if (error) throw error
}

export async function deleteAllVimProgress(userId: string) {
  if (!supabase) return

  const { error } = await supabase.from('vim_drill_results').delete().eq('user_id', userId)
  if (error) throw error
}

export async function fetchTypingProgress(userId: string) {
  if (!supabase) {
    return { charStats: {}, tokenStats: {}, levelResults: {}, sessions: [] }
  }

  const [chars, tokens, levels, sessions] = await Promise.all([
    supabase
      .from('typing_char_stats')
      .select('char, hits, miss, last_seen')
      .eq('user_id', userId),
    supabase
      .from('typing_token_stats')
      .select('token, hits, miss, last_seen')
      .eq('user_id', userId),
    supabase
      .from('typing_level_results')
      .select('level_id, wpm, accuracy, passed, completed_at')
      .eq('user_id', userId),
    supabase
      .from('typing_sessions')
      .select('wpm, accuracy, passed, completed_at')
      .eq('user_id', userId)
      .order('completed_at', { ascending: false })
      .limit(20),
  ])

  const error = chars.error ?? tokens.error ?? levels.error ?? sessions.error
  if (error) throw error

  return {
    charStats: Object.fromEntries(
      (chars.data ?? []).map((row) => [
        row.char,
        { hits: row.hits, miss: row.miss, lastSeen: row.last_seen },
      ]),
    ) as Record<string, RemoteCharStat>,
    tokenStats: Object.fromEntries(
      (tokens.data ?? []).map((row) => [
        row.token,
        { hits: row.hits, miss: row.miss, lastSeen: row.last_seen },
      ]),
    ) as Record<string, RemoteTokenStat>,
    levelResults: Object.fromEntries(
      (levels.data ?? []).map((row) => [
        row.level_id,
        {
          wpm: row.wpm,
          accuracy: row.accuracy,
          passed: row.passed,
          completedAt: row.completed_at,
        },
      ]),
    ) as Record<string, RemoteLevelResult>,
    sessions: (sessions.data ?? []).map((row) => ({
      wpm: row.wpm,
      accuracy: row.accuracy,
      passed: row.passed,
      completedAt: row.completed_at,
    })) as RemoteLevelResult[],
  }
}

export async function syncTypingProgress(userId: string, progress: Awaited<ReturnType<typeof fetchTypingProgress>>) {
  if (!supabase) return

  const charRows = Object.entries(progress.charStats).map(([char, stat]) => ({
    user_id: userId,
    char,
    hits: stat.hits,
    miss: stat.miss,
    last_seen: stat.lastSeen,
  }))
  const tokenRows = Object.entries(progress.tokenStats).map(([token, stat]) => ({
    user_id: userId,
    token,
    hits: stat.hits,
    miss: stat.miss,
    last_seen: stat.lastSeen,
  }))
  const levelRows = Object.entries(progress.levelResults).map(([levelId, result]) => ({
    user_id: userId,
    level_id: levelId,
    wpm: result.wpm,
    accuracy: result.accuracy,
    passed: result.passed,
    completed_at: result.completedAt,
  }))
  const sessionRows = progress.sessions.map((session) => ({
    user_id: userId,
    wpm: session.wpm,
    accuracy: session.accuracy,
    passed: session.passed,
    completed_at: session.completedAt,
  }))

  const writes = [
    charRows.length ? supabase.from('typing_char_stats').upsert(charRows) : undefined,
    tokenRows.length ? supabase.from('typing_token_stats').upsert(tokenRows) : undefined,
    levelRows.length ? supabase.from('typing_level_results').upsert(levelRows) : undefined,
    sessionRows.length ? supabase.from('typing_sessions').insert(sessionRows) : undefined,
  ].filter(Boolean)

  const results = await Promise.all(writes)
  const error = results.find((result) => result?.error)?.error
  if (error) throw error
}

export async function deleteAllTypingProgress(userId: string) {
  if (!supabase) return

  const results = await Promise.all([
    supabase.from('typing_char_stats').delete().eq('user_id', userId),
    supabase.from('typing_token_stats').delete().eq('user_id', userId),
    supabase.from('typing_level_results').delete().eq('user_id', userId),
    supabase.from('typing_sessions').delete().eq('user_id', userId),
  ])
  const error = results.find((result) => result.error)?.error
  if (error) throw error
}
