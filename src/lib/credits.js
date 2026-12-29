// Who took a built-in bakery photo, and under which licence.
//
// Most built-in photos are someone else's, shared under a Creative Commons
// licence that says: use it freely, but show my name and the licence. So the
// credit has to appear wherever the photo is shown large.
//
// The credit is looked up by the photo's address rather than stored on the
// bakery. When someone ranks a built-in bakery its photo address is copied onto
// their own record and synced; a separate credit field would not survive that
// trip (the cloud table has no column for it), but the address always does.

import { SEED_CITIES } from './seed.js'

const CC = /^CC (BY(?:-SA)?) (\d\.\d)(?: ([a-z]{2}))?$/

/** The licence's own page, or null when there is none to link (public domain). */
export function licenseUrl(license) {
  if (license === 'CC0') return 'https://creativecommons.org/publicdomain/zero/1.0/'
  const m = CC.exec(license || '')
  if (!m) return null
  const [, kind, version, country] = m
  return `https://creativecommons.org/licenses/${kind.toLowerCase()}/${version}/${country ? `${country}/` : ''}`
}

/** photo address -> credit, for every built-in photo that carries one. */
export function buildCredits(cities) {
  const map = new Map()
  for (const city of cities) {
    for (const b of city.bakeries) {
      if (b.photo && b.credit) map.set(b.photo, b.credit)
    }
  }
  return map
}

const CREDITS = buildCredits(SEED_CITIES)

/**
 * The credit owed for a photo, or null — a person's own upload, a photo of
 * Sara's, or no photo at all owes nothing.
 */
export function creditFor(photo, credits = CREDITS) {
  if (typeof photo !== 'string') return null
  return credits.get(photo) || null
}
