import { useCallback, useMemo, useRef, useState } from 'react'
import people from '../lib/people.json'
import logos from '../lib/logos.json'
import songs from '../lib/songs.json'
import movies from '../lib/movies.json'
import bank from '../lib/world-bank.json'
import {
  HISTORY_KEY, LOGO_HISTORY_KEY, SONG_HISTORY_KEY, MOVIE_HISTORY_KEY, SONG_SECONDS,
  loadHistory, bestLabel, sampleArt, photoUrl, ROUND_SIZE,
  choosePool, pickerFor, pickRound, withFavs, toggleEra, AGES, WORKS, toggleIn, ARTISTS, toggleArtist, RAP_ERAS, toggleRapEra, chooseSongs, loadPoolChoice, savePoolChoice,
} from '../lib/quiz.js'
import { historyKey, flagUrl } from '../lib/world.js'
import { Backdrop } from '../components/QuizParts.jsx'
import FaceGame, { useFitHeight, useTilt, unlockAudio } from './FaceGame.jsx'
import WorldQuiz from './WorldQuiz.jsx'

const BASE = import.meta.env.BASE_URL
const STORE = typeof localStorage !== 'undefined' ? localStorage : null

// Country → Capital has no pictures of its own: a small globe with a map pin
function GlobeArt() {
  return (
    <svg className="q-tile-globe" viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <radialGradient id="q-globe-sea" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#bfe9ff" />
          <stop offset="60%" stopColor="#5fb6ee" />
          <stop offset="100%" stopColor="#3a7fd0" />
        </radialGradient>
        <linearGradient id="q-globe-pin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff6fae" />
          <stop offset="100%" stopColor="#d81b78" />
        </linearGradient>
      </defs>
      <circle cx="58" cy="64" r="44" fill="url(#q-globe-sea)" />
      <path d="M30 46c8-6 18-4 22 2s-2 12 4 16 14-2 16 6-8 14-16 12-10 6-18 2-6-14-12-18-4-14 4-20z" fill="#8fd9a8" opacity=".95" />
      <path d="M70 30c8 0 18 6 22 14s-4 8-10 6-12 2-14-4 0-16 2-16z" fill="#8fd9a8" opacity=".95" />
      <path d="M74 84c6-2 14 0 14 6s-10 10-16 6-4-10 2-12z" fill="#8fd9a8" opacity=".95" />
      <ellipse cx="58" cy="64" rx="44" ry="16" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="1.5" />
      <ellipse cx="58" cy="64" rx="18" ry="44" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="1.5" />
      <circle cx="44" cy="44" r="16" fill="#fff" opacity=".25" />
      <g transform="translate(70 18)">
        <path d="M14 0C6 0 0 6 0 14c0 10 14 26 14 26s14-16 14-26C28 6 22 0 14 0z" fill="url(#q-globe-pin)" />
        <circle cx="14" cy="14" r="5.5" fill="#fff" />
      </g>
    </svg>
  )
}

// Before Who Is This?, Guess the Song and Guess the Movie: what to play with
const GROUP_LABEL = { logo: { mix: 'All', kr: 'Korean', world: 'Global' }, face: { mix: 'Mix', kr: 'Korean', world: 'Not Korean' }, song: { mix: 'Mix', kr: 'Korean', world: 'Pop' }, movie: { mix: 'All', kr: 'Korean', world: 'Not Korean' } }
const ERA_LABEL = { all: 'All', '80s': '80s–90s', '00s': '2000s', '10s': '2010s', '20s': '2020s–now' }
const AGE_LABEL = { all: 'All', u30: 'Under 30', '30s': '30s', '40s': '40s', '50s': '50s', '60s': '60+' }
const WORK_LABEL = { all: 'All', screen: 'Actors', music: 'Singers', sport: 'Athletes', tv: 'TV & online', world: 'World figures', char: 'Characters' }
const BY_LABEL = { period: 'By period', artist: 'By artist', rap: 'Rap' }
// shown in English; the songs themselves are listed under the Korean name
const ARTIST_LABEL = { ...Object.fromEntries(ARTISTS.map((a) => [a, a])), 아이유: 'IU', 뉴진스: 'NewJeans' }
// two groups that each fill whole rows of three: 21 pop and rap artists, 6 K-pop
const KPOP = ['BTS', 'BLACKPINK', '아이유', 'BIGBANG', 'TWICE', '뉴진스']
const artistRow = (kpop) => Object.fromEntries(ARTISTS.filter((a) => KPOP.includes(a) === kpop).map((a) => [a, ARTIST_LABEL[a]]))
const POP_LABEL = artistRow(false), KPOP_LABEL = artistRow(true)
const RAP_LABEL = { all: 'All', ...Object.fromEntries(RAP_ERAS.map((e) => [e, ERA_LABEL[e]])) }
const PICK = {
  face: { title: 'Who Is This?', label: 'Faces', what: 'faces', pool: people, traits: true },
  logo: { title: 'Logo Quiz', label: 'Logos', what: 'logos', pool: logos },
  song: { title: 'Guess the Song', label: 'Songs', what: 'songs', pool: songs, periods: true, artists: true },
  movie: { title: 'Guess the Movie', label: 'Movies', what: 'movies', pool: movies, periods: true },
}

// one choice (value is a key), or several at once (value is a list; empty = 'all')
function Seg({ label, options, value, onChange, grid }) {
  const multi = Array.isArray(value)
  const on = (k) => (multi ? (value.length ? value.includes(k) : k === 'all') : value === k)
  return (
    <div className="q-seg-wrap">
      <p className="q-eyebrow">{label}</p>
      <div className={`q-seg${Object.keys(options).length === 5 ? ' five' : ''}${grid ? ` chips ${grid}` : ''}`} role={multi ? 'group' : 'radiogroup'} aria-label={label}>
        {Object.entries(options).map(([k, text]) => (
          <button key={k} role={multi ? 'checkbox' : 'radio'} aria-checked={on(k)} className={on(k) ? 'on' : ''} onClick={() => onChange(k)}>
            {text}
          </button>
        ))}
      </div>
    </div>
  )
}

function PoolPicker({ kind, onStart, onBack }) {
  const { title, label, what, pool, periods, artists, traits } = PICK[kind]
  const [choice, setChoice] = useState(() => loadPoolChoice(kind))
  const set = (patch) => setChoice((c) => { const next = { ...c, ...patch }; savePoolChoice(kind, next); return next })
  const byArtist = artists && choice.by === 'artist'
  const rap = artists && choice.by === 'rap'
  const n = artists ? chooseSongs(pool, choice).length : choosePool(pool, periods || traits ? choice : { group: choice.group }).length
  // the artist list is taller than a small phone, so there Start sits above it and stays in view
  const go = (
      <div className="q-pick-go">
      <p className="q-pick-count">{byArtist && !choice.artists.length ? 'Pick an artist to start' : `${n.toLocaleString()} ${what}`}{n > 0 && n < ROUND_SIZE ? ` · a short game of ${n}` : ''}</p>
      <div className="q-row">
        <button className="q-btn glassy" disabled={!n} onClick={() => onStart(choice)}>Start</button>
        <button className="q-btn stop" onClick={onBack}>Back</button>
      </div>
      </div>
  )
  return (
    <main className="screen quiz">
      <Backdrop />
      <section className="glass q-pick" key="pick">
        <h2 className="q-pick-title">{title}</h2>
        {artists && <Seg label="Play" options={BY_LABEL} value={choice.by} onChange={(by) => set({ by })} />}
        {byArtist && go}
        {byArtist && <Seg label="Pop & rap · pick one or more" options={POP_LABEL} value={choice.artists} grid="thirds" onChange={(a) => set({ artists: toggleArtist(choice.artists, a) })} />}
        {byArtist && <Seg label="K-pop" options={KPOP_LABEL} value={choice.artists} grid="thirds" onChange={(a) => set({ artists: toggleArtist(choice.artists, a) })} />}
        {rap && <Seg label="Period · pick one or more" options={RAP_LABEL} value={choice.rapEras} onChange={(era) => set({ rapEras: toggleRapEra(choice.rapEras, era) })} />}
        {!byArtist && !rap && <Seg label={label} options={GROUP_LABEL[kind]} value={choice.group} onChange={(group) => set({ group })} />}
        {periods && !byArtist && !rap && <Seg label="Period · pick one or more" options={ERA_LABEL} value={choice.eras} onChange={(era) => set({ eras: toggleEra(choice.eras, era) })} />}
        {traits && <Seg label="Age · pick one or more" options={AGE_LABEL} value={choice.ages} grid="thirds" onChange={(a) => set({ ages: toggleIn(AGES, choice.ages, a) })} />}
        {traits && <Seg label="Work · pick one or more" options={WORK_LABEL} value={choice.works} grid="four-three" onChange={(w) => set({ works: toggleIn(WORKS, choice.works, w) })} />}
        {!byArtist && go}
      </section>
    </main>
  )
}

function Stack({ srcs, kind }) {
  return (
    <div className={`q-tile-stack ${kind}`} aria-hidden="true">
      {srcs.map((src, i) => (
        <span key={src + i} className={`q-tile-card c${i}`}>
          <img src={src} alt="" loading="lazy" decoding="async" />
        </span>
      ))}
    </div>
  )
}

export default function Quiz() {
  const [open, setOpen] = useState(null) // 'face' | 'logo' | 'capital' | 'flag' | 'song' | 'movie' | 'pick-face' | 'pick-song' | 'pick-movie'
  const [choice, setChoice] = useState(null) // the pool picked before a face, song or movie game
  const back = useCallback(() => setOpen(null), [])
  // the arrow during a game: back to that quiz's options, or a new round where there are none
  const [run, setRun] = useState(0)
  const restart = () => { if (PICK[open]) setOpen('pick-' + open); else setRun((n) => n + 1) }
  const root = useRef(null)
  const hub = useRef(null)
  useTilt(root)
  useFitHeight(hub, open === null) // the six tiles fill the screen down to the tab bar

  // a fresh picture stack every time the hub shows
  const art = useMemo(() => ({
    face: sampleArt(choosePool(people)).map((p) => photoUrl(p, BASE)),
    logo: sampleArt(logos).map((p) => photoUrl(p, BASE, 'logos')),
    flag: sampleArt(bank).map((c) => flagUrl(c, BASE)),
    song: sampleArt(songs).map((x) => x.art),
    movie: sampleArt(movies).map((x) => x.art),
  }), [open]) // eslint-disable-line react-hooks/exhaustive-deps

  if (open?.startsWith('pick-')) {
    const kind = open.slice(5)
    return (
      <PoolPicker
        key={kind} kind={kind}
        onStart={(c) => { if (kind === 'song') unlockAudio(); setChoice(c); setOpen(kind) }}
        onBack={back}
      />
    )
  }
  if (open === 'face') {
    const c = choice || { group: 'mix' }
    return <FaceGame onBack={restart} pool={choosePool(people, c)} pick={pickerFor(c.group)} storeKey={HISTORY_KEY} onExit={back} />
  }
  // like movies, 'All' logos are drawn plainly, not half Korean
  if (open === 'logo') return <FaceGame onBack={restart} pool={choosePool(logos, choice || {})} dir="logos" storeKey={LOGO_HISTORY_KEY} kind="logo" onExit={back} />
  if (open === 'song') {
    const c = choice || { group: 'mix' }
    // by artist and rap: a plain draw, so a game is not half favourites or half Korean
    return <FaceGame onBack={restart} pool={chooseSongs(songs, c)} storeKey={SONG_HISTORY_KEY} kind="song" pick={c.by !== 'period' ? pickRound : withFavs(pickerFor(c.group))} seconds={SONG_SECONDS} onExit={back} />
  }
  // 'All' movies are drawn plainly, not half Korean like faces and songs
  if (open === 'movie') return <FaceGame onBack={restart} pool={choosePool(movies, choice || {})} pick={pickRound} storeKey={MOVIE_HISTORY_KEY} kind="movie" onExit={back} />
  if (open === 'capital' || open === 'flag') return <WorldQuiz key={run} onBack={restart} kind={open} onExit={back} />

  const tiles = [
    { id: 'face', title: 'Who Is This?', key: HISTORY_KEY, off: !people.length, art: <Stack srcs={art.face} kind="face" /> },
    { id: 'capital', title: <>Country <i>→</i> Capital</>, label: 'Country to Capital', key: historyKey('capital'), art: <GlobeArt /> },
    { id: 'flag', title: <>Flag <i>→</i> Country</>, label: 'Flag to Country', key: historyKey('flag'), art: <Stack srcs={art.flag} kind="flag" /> },
    { id: 'logo', title: 'Logo Quiz', key: LOGO_HISTORY_KEY, off: !logos.length, art: <Stack srcs={art.logo} kind="logo" /> },
    { id: 'song', title: 'Guess the Song', key: SONG_HISTORY_KEY, off: !songs.length, art: <Stack srcs={art.song} kind="cover" /> },
    { id: 'movie', title: 'Guess the Movie', key: MOVIE_HISTORY_KEY, off: !movies.length, art: <Stack srcs={art.movie} kind="poster" /> },
  ].filter((t) => t.id !== 'movie' || movies.length) // the movie tile appears once its list is built

  return (
    <main className="screen quiz" ref={root}>
      <Backdrop />
      <section className="q-hub" key="hub" ref={hub}>
        <div className="q-tiles">
          {tiles.map((t) => {
            const chip = bestLabel(loadHistory(STORE, t.key))
            return (
              <button
                key={t.id}
                className={`glass q-tile t-${t.id}`}
                onClick={() => { if (t.id === 'song') unlockAudio(); setOpen(PICK[t.id] ? 'pick-' + t.id : t.id) }}
                disabled={t.off}
                aria-label={`${t.label || t.title}, ${chip}`}
              >
                <span className="q-tile-art">{t.art}</span>
                <span className="q-tile-foot">
                  <span className="q-tile-title">{t.title}</span>
                  <span className={`q-tile-chip${chip === 'New' ? ' new' : ''}`}>{chip}</span>
                </span>
              </button>
            )
          })}
        </div>
        <a className="q-credits" href={`${BASE}quiz/credits.html`}>
          Credits
        </a>
      </section>
    </main>
  )
}
