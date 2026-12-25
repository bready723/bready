// Who Is This? — a face-recall game. Pure logic only: the screen owns the
// one-second interval and the photo element, and feeds this reducer actions.

export const ROUND_SIZE = 20
export const SECONDS = 5

// Fisher–Yates on a copy. `rng` is injectable so tests are deterministic.
export function shuffle(list, rng = Math.random) {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

// Distinct people for one game; the whole pool when it is smaller than a round.
export function pickRound(pool, n = ROUND_SIZE, rng = Math.random) {
  return shuffle(pool, rng).slice(0, n)
}

// Honour-system score scaled to 100 (20 questions → 5 points each).
export function scoreOf(answers, total) {
  const correct = answers.filter(Boolean).length
  return { correct, total, score: total > 0 ? Math.round((correct * 100) / total) : 0 }
}

// Guess the Song: half Korean songs, half global, shuffled together. When one
// side runs short the other fills the round.
export function pickMixed(pool, n = ROUND_SIZE, rng = Math.random) {
  const kr = shuffle(pool.filter((x) => x.kr), rng)
  const world = shuffle(pool.filter((x) => !x.kr), rng)
  const half = Math.ceil(n / 2)
  const a = kr.slice(0, Math.max(half, n - world.length))
  const b = world.slice(0, n - a.length)
  return shuffle([...a, ...b], rng).slice(0, n)
}

// phase: idle → loading (photo on its way) → countdown → revealed → … → done
// seconds: the clock for each question (5 for pictures, longer for songs)
export const initialState = { phase: 'idle', round: [], index: 0, seconds: SECONDS, secondsLeft: SECONDS, answers: [] }

const question = (state, index) => ({ ...state, phase: 'loading', index, secondsLeft: state.seconds })

export function quizReducer(state, action) {
  switch (action.type) {
    case 'start':
    case 'replay':
      return question({ ...initialState, round: action.round, seconds: action.seconds || state.seconds || SECONDS }, 0)
    case 'loaded':
      // The clock starts only once the photo is on screen, so a slow network
      // never eats the five seconds.
      return state.phase === 'loading' ? { ...state, phase: 'countdown' } : state
    case 'tick': {
      if (state.phase !== 'countdown') return state
      const secondsLeft = state.secondsLeft - 1
      return secondsLeft <= 0 ? { ...state, secondsLeft: 0, phase: 'revealed' } : { ...state, secondsLeft }
    }
    case 'reveal':
      return state.phase === 'countdown' || state.phase === 'loading' ? { ...state, phase: 'revealed' } : state
    case 'answer': {
      if (state.phase !== 'revealed') return state
      const answers = [...state.answers, !!action.right]
      const next = state.index + 1
      return next >= state.round.length ? { ...state, answers, phase: 'done' } : question({ ...state, answers }, next)
    }
    case 'stop':
      return initialState
    default:
      return state
  }
}

// `dir`: 'quiz' for faces, 'logos' for the Logo Quiz. Songs and movies carry
// their own picture address (Apple / TMDB), streamed at play time.
export function photoUrl(person, base = '/', dir = 'quiz') {
  if (person.art) return person.art
  return `${base.replace(/\/$/, '')}/${dir}/${person.file}`
}

// CC BY / BY-SA ask for credit where the photo is shown.
export function creditLine(person, label = 'Photo') {
  if (person.preview) return 'Preview: Apple Music'
  if (person.source === 'tmdb') return 'Image: TMDB'
  if (person.source !== 'commons') return ''
  return `${label}: ${person.credit || 'Wikimedia Commons'} · ${person.license}`
}

// the small line under a revealed song or movie: "Artist · 2019"; under a K-pop face: its group
export function subLine(item) {
  if (item.group) return item.group
  const who = item.artist && item.altArtist ? `${item.artist} (${item.altArtist})` : item.artist
  return [who, item.year].filter(Boolean).join(' · ')
}

// ---- score history: finished games, newest first, kept on this phone ----
export const HISTORY_KEY = 'bready.quiz.v1'
export const LOGO_HISTORY_KEY = 'bready.logo.v1'
export const SONG_HISTORY_KEY = 'bready.song.v1'
export const MOVIE_HISTORY_KEY = 'bready.movie.v1'
export const SONG_SECONDS = 10
export const HISTORY_MAX = 50
export const SCORES_EVENT = 'bready:scores' // tells the app a score was saved, so it can back it up

const defaultStore = () => (typeof localStorage !== 'undefined' ? localStorage : null)
const isRow = (r) => r && Number.isFinite(r.at) && Number.isFinite(r.score) && Number.isFinite(r.correct) && Number.isFinite(r.total)

export function loadHistory(store = defaultStore(), key = HISTORY_KEY) {
  try {
    const list = JSON.parse(store?.getItem(key) || '[]')
    return Array.isArray(list) ? list.filter(isRow) : []
  } catch {
    return []
  }
}

export function addResult(history, { score, correct, total }, at = Date.now(), name = DEFAULT_NAME) {
  return [{ at, score, correct, total, name: cleanName(name) }, ...history].slice(0, HISTORY_MAX)
}

// player names: family shares one phone, so each game is tagged with who played
export const NAME_KEY = 'bready.quiz.name'
export const NAME_MAX = 12
export const DEFAULT_NAME = 'Player'

export function cleanName(name) {
  const s = String(name ?? '').replace(/\s+/g, ' ').trim()
  return [...s].slice(0, NAME_MAX).join('').trim() || DEFAULT_NAME
}

export const nameOf = (row) => cleanName(row?.name)

// distinct names, newest first; the "Player" fallback is not offered as a pick
export function recentNames(history, n = 5) {
  const out = []
  for (const row of history) {
    const name = nameOf(row)
    if (name !== DEFAULT_NAME && !out.includes(name)) out.push(name)
    if (out.length === n) break
  }
  return out
}

// the game just played is history[0]; Save renames it instead of adding a row
export function renameLast(history, name) {
  if (!history.length) return history
  return [{ ...history[0], name: cleanName(name) }, ...history.slice(1)]
}

// fixing a typo'd name: every game saved under it on this scoreboard takes the new one
export function renameAll(history, from, to) {
  const old = cleanName(from), name = cleanName(to)
  if (old === name) return history
  return history.map((row) => (nameOf(row) === old ? { ...row, name } : row))
}

export function bestRow(history) {
  return history.reduce((top, row) => (top && top.score >= row.score ? top : row), null)
}

export function loadName(store = defaultStore()) {
  try {
    const v = store?.getItem(NAME_KEY)
    return v ? cleanName(v) : ''
  } catch {
    return ''
  }
}

export function saveName(name, store = defaultStore()) {
  try {
    if (!store) return false
    store.setItem(NAME_KEY, cleanName(name))
    return true
  } catch {
    return false
  }
}

export function saveHistory(history, store = defaultStore(), key = HISTORY_KEY) {
  try {
    if (!store) return false
    store.setItem(key, JSON.stringify(history))
    if (typeof window !== 'undefined') window.dispatchEvent(new Event(SCORES_EVENT))
    return true
  } catch {
    return false
  }
}

export function summarize(history) {
  if (!history.length) return { games: 0, best: null, average: null }
  const scores = history.map((h) => h.score)
  return { games: scores.length, best: Math.max(...scores), average: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) }
}

// hub tile chip: best score so far, or "New" before the first game
export function bestLabel(history) {
  const { best } = summarize(history || [])
  return best === null ? 'New' : `Best ${best}`
}

// a few random items for a hub tile's picture stack
export function sampleArt(pool, n = 3, rng = Math.random) {
  return pickRound(pool || [], n, rng)
}

// history[0] is the game just played
export function isNewBest(history) {
  if (history.length < 2) return false
  return history[0].score > Math.max(...history.slice(1).map((h) => h.score))
}

export function playedLabel(at, now = new Date()) {
  const d = new Date(at)
  const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
  const diff = Math.round((day(now) - day(d)) / 86400000)
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  if (diff === 0) return `Today ${time}`
  if (diff === 1) return `Yesterday ${time}`
  const opts = { month: 'short', day: 'numeric', ...(d.getFullYear() !== now.getFullYear() ? { year: 'numeric' } : {}) }
  return d.toLocaleDateString('en-US', opts)
}

// ---- choosing the pool (Sara, 2026-11-22) ----
// Who Is This?, Guess the Song and Guess the Movie can be played as a mix, Korean only, or
// not Korean; songs and movies can also be narrowed to one or more periods (2026-12-25).
export const GROUPS = ['mix', 'kr', 'world']
export const ERAS = ['80s', '00s', '10s', '20s']

export function eraOf(year) {
  const y = parseInt(year, 10)
  if (!y) return null
  if (y < 1980) return 'old'
  if (y < 2000) return '80s'
  if (y < 2010) return '00s'
  if (y < 2020) return '10s'
  return '20s'
}

// `rare` marks faces too little known for the game (kept in the file, never drawn)
// `eras` lists the periods to play; none = every period
// Who Is This? can be narrowed by age and by work (Sara, 2026-12-25). The birth date is
// stored, not the age, so people move up a group on their birthday. Someone who has died
// counts as the age they would be now. K-pop groups and characters have no age.
export const AGES = ['u30', '30s', '40s', '50s', '60s']
export const WORKS = ['screen', 'music', 'sport', 'tv', 'world', 'char']
export function ageOf(born, now = new Date()) {
  if (!born) return null
  const [y, m, d] = born.split('-').map(Number)
  const before = now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)
  return now.getFullYear() - y - (before ? 1 : 0)
}
export function ageGroupOf(born, now) {
  const age = ageOf(born, now)
  if (age === null) return null
  return AGES[Math.min(4, Math.max(0, Math.floor(age / 10) - 2))]
}
// tapping one adds it or takes it away; 'all' clears the list, and so does picking every one
export function toggleIn(all, list, one) {
  if (one === 'all') return []
  const next = all.filter((x) => (x === one) !== list.includes(x))
  return next.length === all.length ? [] : next
}

export function choosePool(pool, { group = 'mix', eras = [], ages = [], works = [] } = {}) {
  return pool.filter((x) => !x.rare
    && (group === 'mix' || (group === 'kr') === !!x.kr)
    && (!eras.length || eras.includes(eraOf(x.year)))
    && (!ages.length || ages.includes(ageGroupOf(x.born)))
    && (!works.length || works.includes(x.work)))
}

// tapping a period adds it or takes it away; 'all' clears the list, and so does picking every one
export function toggleEra(eras, era) {
  if (era === 'all') return []
  const next = ERAS.filter((e) => (e === era) !== eras.includes(e))
  return next.length === ERAS.length ? [] : next
}

// a mix is half Korean, half not; a single group is drawn plainly
export const pickerFor = (group) => (group === 'mix' ? pickMixed : pickRound)

// Guess the Song (Sara 2026-11-25): half of each round comes from her own playlist
// (songs marked `fav`), the other half from the rest; each half is drawn with `pick`, so a
// mix stays half Korean. At most a third of the favourites play in one round, so a period
// with only a few of them (Korean 80s) does not repeat the same songs every game.
// When the others run short the favourites fill the round.
// A mix draws its Korean and its other half separately, so that limit holds for each half
// (2026-12-25: the 7 Korean 80s-90s favourites were coming up in nearly every mix).
export function withFavs(pick) {
  return (pool, n = ROUND_SIZE, rng = Math.random) => {
    if (pick === pickMixed) {
      const kr = pool.filter((x) => x.kr)
      const world = pool.filter((x) => !x.kr)
      const nKr = Math.min(kr.length, Math.max(Math.round(n / 2), n - world.length))
      const draw = withFavs(pickRound)
      return shuffle([...draw(kr, nKr, rng), ...draw(world, n - nKr, rng)], rng)
    }
    const favs = pool.filter((x) => x.fav)
    const rest = pool.filter((x) => !x.fav)
    const half = Math.ceil(n / 2)
    const a = pick(favs, Math.min(favs.length, Math.max(Math.min(half, Math.ceil(favs.length / 3)), n - rest.length)), rng)
    const b = pick(rest, n - a.length, rng)
    return shuffle([...a, ...b], rng).slice(0, n)
  }
}

// Guess the Song by artist (Sara 2026-12-25): one or more of the most popular artists.
// A song counts for everyone credited on it, so a duet turns up under both names.
export const ARTISTS = [
  'Kanye West', 'Ariana Grande', 'Justin Bieber', 'Taylor Swift', 'Ed Sheeran', 'Bruno Mars',
  'The Weeknd', 'Drake', 'Rihanna', 'Beyoncé', 'Billie Eilish', 'Olivia Rodrigo',
  'Sabrina Carpenter', 'Katy Perry', 'Dua Lipa', 'Lady Gaga', 'Harry Styles', 'Post Malone',
  'Maroon 5', 'Coldplay', 'Michael Jackson', 'BTS', 'BLACKPINK', '아이유', 'BIGBANG', 'TWICE', '뉴진스',
]
const OTHER_NAME = { BTS: ['방탄소년단'], 아이유: ['IU'], 뉴진스: ['NewJeans'], BIGBANG: ['빅뱅'], TWICE: ['트와이스'], BLACKPINK: ['블랙핑크'] }
const credits = (song) => [song.artist, song.altArtist].filter(Boolean)
  .flatMap((a) => a.split(/\s*(?:,|&|\(|\)|\/|\bfeat\.?|\bwith\b|\sx\s)\s*/i))
  .map((a) => a.trim().toLowerCase())

export function byArtists(songs, artists) {
  const names = new Set(artists.flatMap((a) => [a, ...(OTHER_NAME[a] || [])]).map((a) => a.toLowerCase()))
  return songs.filter((x) => credits(x).some((c) => names.has(c)))
}

export const toggleArtist = (list, a) => ARTISTS.filter((x) => (x === a) !== list.includes(x))

// Rap (Sara 2026-12-25): songs marked `rap`, from the 2000s on, about 100 for each decade
export const RAP_ERAS = ['00s', '10s', '20s']
export const toggleRapEra = (eras, era) => {
  if (era === 'all') return []
  const next = RAP_ERAS.filter((e) => (e === era) !== eras.includes(e))
  return next.length === RAP_ERAS.length ? [] : next
}
const rapSongs = (songs, eras) => songs.filter((x) => x.rap && (!eras.length || eras.includes(eraOf(x.year))))

// the songs for a choice: by artist, rap, or by Korean / Pop and period.
// `deep` marks lesser-known songs that only artist and rap games play, so mixed rounds stay guessable.
export const chooseSongs = (songs, choice) =>
  (choice.by === 'rap' ? rapSongs(songs, choice.rapEras || [])
    : choice.by === 'artist' ? byArtists(songs, choice.artists || []) : choosePool(songs.filter((x) => !x.deep), choice))

const poolKey = (kind) => `bready.quiz.pool.${kind}`
export function loadPoolChoice(kind, store = defaultStore()) {
  try {
    const v = JSON.parse(store?.getItem(poolKey(kind)) || '{}')
    const saved = Array.isArray(v.eras) ? v.eras : [v.era] // before 2026-12-25: one `era`
    const choice = { group: GROUPS.includes(v.group) ? v.group : 'mix', eras: ERAS.filter((e) => saved.includes(e)) }
    const known = (all, list) => all.filter((x) => Array.isArray(list) && list.includes(x))
    if (kind === 'face') return { ...choice, ages: known(AGES, v.ages), works: known(WORKS, v.works) }
    if (kind !== 'song') return choice
    const artists = Array.isArray(v.artists) ? v.artists : []
    return { ...choice, by: ['artist', 'rap'].includes(v.by) ? v.by : 'period', artists: ARTISTS.filter((a) => artists.includes(a)), rapEras: RAP_ERAS.filter((e) => Array.isArray(v.rapEras) && v.rapEras.includes(e)) }
  } catch {
    return kind === 'song' ? { group: 'mix', eras: [], by: 'period', artists: [], rapEras: [] } : { group: 'mix', eras: [], ...(kind === 'face' ? { ages: [], works: [] } : {}) }
  }
}
export function savePoolChoice(kind, choice, store = defaultStore()) {
  try {
    if (!store) return false
    store.setItem(poolKey(kind), JSON.stringify(choice))
    return true
  } catch {
    return false
  }
}
