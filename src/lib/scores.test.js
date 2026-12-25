import { describe, it, expect } from 'vitest'
import { syncScores, SCORE_GAMES } from './scores.js'
import { HISTORY_KEY, SONG_HISTORY_KEY, HISTORY_MAX, loadHistory, renameAll } from './quiz.js'

const memory = (seed = {}) => {
  const m = new Map(Object.entries(seed).map(([k, v]) => [k, JSON.stringify(v)]))
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }
}
const row = (at, score = 100, name = 'Mia') => ({ at, score, correct: 10, total: 20, name })

// one shared server; each client only sees its own user's rows, as RLS does
const server = () => {
  const rows = new Map()
  const state = { rows, fail: null }
  state.as = (id) => ({
    from: () => ({
      select: () => ({ order: () => ({ limit: async () => state.fail === 'read'
        ? { data: null, error: { message: 'denied' } }
        : { data: [...rows.values()].filter((r) => r.user_id === id), error: null } }) }),
      upsert: async (list) => {
        if (state.fail === 'write') return { error: { message: 'denied' } }
        for (const r of list) rows.set(`${r.user_id}|${r.game}|${r.played_at}`, r)
        return { error: null }
      },
    }),
  })
  return state
}
const A = { id: 'a' }, B = { id: 'b' }

describe('quiz scores in the account', () => {
  it('covers all six games', () => expect(new Set(SCORE_GAMES).size).toBe(6))

  it('sends games already on the phone, once', async () => {
    const s = server(), store = memory({ [SONG_HISTORY_KEY]: [row(2), row(1)] })
    expect(await syncScores(A, { client: s.as('a'), store })).toMatchObject({ ok: true, sent: 2, changed: false })
    expect(await syncScores(A, { client: s.as('a'), store })).toMatchObject({ ok: true, sent: 0, changed: false })
    expect(s.rows.size).toBe(2)
  })

  it('brings scores to a new phone and joins both sets, newest first', async () => {
    const s = server()
    await syncScores(A, { client: s.as('a'), store: memory({ [HISTORY_KEY]: [row(3), row(1)] }) })
    const phone = memory({ [HISTORY_KEY]: [row(2)] })
    expect(await syncScores(A, { client: s.as('a'), store: phone })).toMatchObject({ sent: 1, changed: true })
    expect(loadHistory(phone, HISTORY_KEY).map((r) => r.at)).toEqual([3, 2, 1])
  })

  it('carries a fixed name to the other phone, and not back again', async () => {
    const s = server(), one = memory({ [HISTORY_KEY]: [row(1, 100, 'Mai')] }), two = memory()
    await syncScores(A, { client: s.as('a'), store: one })
    await syncScores(A, { client: s.as('a'), store: two })
    one.setItem(HISTORY_KEY, JSON.stringify(renameAll(loadHistory(one, HISTORY_KEY), 'Mai', 'Mia')))
    await syncScores(A, { client: s.as('a'), store: one })
    await syncScores(A, { client: s.as('a'), store: two })
    expect(loadHistory(two, HISTORY_KEY)[0].name).toBe('Mia')
    expect([...s.rows.values()][0].name).toBe('Mia')
  })

  it('does not hand one person’s games to the next person on a shared phone', async () => {
    const s = server(), store = memory({ [HISTORY_KEY]: [row(1)] })
    await syncScores(A, { client: s.as('a'), store })
    store.setItem(HISTORY_KEY, JSON.stringify([row(2), row(1)]))
    expect((await syncScores(B, { client: s.as('b'), store })).sent).toBe(1)
    expect([...s.rows.values()].filter((r) => r.user_id === 'b').map((r) => r.played_at)).toEqual([2])
  })

  it('keeps the phone’s scores when the server refuses, and sends them later', async () => {
    const s = server(), store = memory({ [HISTORY_KEY]: [row(1)] })
    for (const fail of ['read', 'write']) {
      s.fail = fail
      expect(await syncScores(A, { client: s.as('a'), store })).toMatchObject({ ok: false, error: 'denied' })
      expect(loadHistory(store, HISTORY_KEY)).toHaveLength(1)
    }
    s.fail = null
    expect((await syncScores(A, { client: s.as('a'), store })).sent).toBe(1)
  })

  it('keeps the phone list at its usual length', async () => {
    const s = server()
    await syncScores(A, { client: s.as('a'), store: memory({ [HISTORY_KEY]: Array.from({ length: 50 }, (_, i) => row(100 - i)) }) })
    const store = memory({ [HISTORY_KEY]: [row(200)] })
    await syncScores(A, { client: s.as('a'), store })
    const list = loadHistory(store, HISTORY_KEY)
    expect(list).toHaveLength(HISTORY_MAX)
    expect(list[0].at).toBe(200)
  })

  it('does nothing when signed out, and survives a damaged note', async () => {
    expect((await syncScores(null, { client: server().as('a'), store: memory() })).ok).toBe(false)
    const store = memory({ [HISTORY_KEY]: [row(1)] })
    store.setItem('bready.scores.synced.v1', '{broken')
    expect((await syncScores(A, { client: server().as('a'), store })).sent).toBe(1)
  })
})
