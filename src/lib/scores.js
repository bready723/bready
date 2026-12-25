// Quiz scores in the account. The phone stays the main copy: a game is always
// saved locally first, and signing in only adds a backup. Nothing here deletes.
import { supabase } from './supabase.js'
import { withRetry } from './cloud.js'
import {
  HISTORY_KEY, LOGO_HISTORY_KEY, SONG_HISTORY_KEY, MOVIE_HISTORY_KEY, HISTORY_MAX,
  loadHistory, nameOf,
} from './quiz.js'
import { KINDS, historyKey } from './world.js'

export const SCORE_GAMES = [HISTORY_KEY, LOGO_HISTORY_KEY, SONG_HISTORY_KEY, MOVIE_HISTORY_KEY, ...KINDS.map(historyKey)]
export const SCORES_SYNCED_KEY = 'bready.scores.synced.v1'

const idOf = (game, at) => `${game}|${at}`

/**
 * Compare one phone with one account.
 *
 * `synced` remembers which account each game went to and under what name:
 * { 'game|at': [userId, name] }. So a second person signing in on a shared
 * phone does not collect the first person's games, and a renamed player is
 * sent again while an old name from the server never undoes a local fix.
 */
export function planScores(local, rows, synced, userId) {
  const histories = {}
  const upload = []
  const nextSynced = {}
  let changed = false
  for (const game of SCORE_GAMES) {
    const mine = local[game] || []
    const remote = new Map(rows.filter((r) => r.game === game).map((r) => [Number(r.played_at), r]))
    const merged = mine.map((row) => {
      const id = idOf(game, row.at)
      const known = synced[id]
      const there = remote.get(row.at)
      remote.delete(row.at)
      const name = nameOf(row)
      if (!there && known && known[0] !== userId) {
        nextSynced[id] = known
        return row
      }
      if (there && there.name === name) {
        nextSynced[id] = [userId, name]
        return row
      }
      if (there && known && known[0] === userId && known[1] === name) {
        // unchanged here since the last sync, so the rename came from elsewhere
        nextSynced[id] = [userId, there.name]
        changed = true
        return { ...row, name: there.name }
      }
      upload.push({ user_id: userId, game, played_at: row.at, score: row.score, correct: row.correct, total: row.total, name })
      if (known) nextSynced[id] = known
      return row
    })
    for (const [at, r] of remote) {
      merged.push({ at, score: r.score, correct: r.correct, total: r.total, name: r.name })
      nextSynced[idOf(game, at)] = [userId, r.name]
    }
    const next = merged.sort((a, b) => b.at - a.at).slice(0, HISTORY_MAX)
    if (next.length !== mine.length || next.some((row, i) => row.at !== mine[i].at)) changed = true
    histories[game] = next
  }
  return { histories, upload, synced: nextSynced, changed }
}

function readSynced(store) {
  try {
    return JSON.parse(store.getItem(SCORES_SYNCED_KEY) || '{}') || {}
  } catch {
    return {}
  }
}

/** Returns { ok, sent, changed, error }. Never throws: scores stay on the phone. */
export async function syncScores(user, options = {}) {
  const client = 'client' in options ? options.client : supabase
  const store = 'store' in options ? options.store : (typeof localStorage !== 'undefined' ? localStorage : null)
  if (!client || !user || !store) return { ok: false, reason: 'not-signed-in', sent: 0, changed: false }
  let changed = false
  try {
    const rows = await withRetry(async () => {
      const { data, error } = await client.from('quiz_scores')
        .select('game,played_at,score,correct,total,name')
        .order('played_at', { ascending: false })
        .limit(1000)
      if (error) throw new Error(error.message)
      return data || []
    }, options)
    // Read the phone only now: a game may have finished while we were waiting.
    const local = Object.fromEntries(SCORE_GAMES.map((g) => [g, loadHistory(store, g)]))
    const plan = planScores(local, rows, readSynced(store), user.id)
    if (plan.changed) {
      for (const g of SCORE_GAMES) store.setItem(g, JSON.stringify(plan.histories[g]))
      changed = true
    }
    store.setItem(SCORES_SYNCED_KEY, JSON.stringify(plan.synced))
    if (plan.upload.length) {
      await withRetry(async () => {
        const { error } = await client.from('quiz_scores').upsert(plan.upload, { onConflict: 'user_id,game,played_at' })
        if (error) throw new Error(error.message)
      }, options)
      for (const r of plan.upload) plan.synced[idOf(r.game, r.played_at)] = [user.id, r.name]
      store.setItem(SCORES_SYNCED_KEY, JSON.stringify(plan.synced))
    }
    return { ok: true, sent: plan.upload.length, changed }
  } catch (e) {
    return { ok: false, sent: 0, changed, error: e?.message || 'unreachable' }
  }
}
