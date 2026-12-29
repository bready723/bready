import { describe, it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { SEED_CITIES } from './seed.js'
import { licenseUrl, buildCredits, creditFor } from './credits.js'

const all = SEED_CITIES.flatMap((c) => c.bakeries.map((b) => ({ ...b, city: c.city })))
const withPhoto = all.filter((b) => b.photo)

describe('licenseUrl', () => {
  it('links each Creative Commons licence to its own page', () => {
    expect(licenseUrl('CC BY 2.0')).toBe('https://creativecommons.org/licenses/by/2.0/')
    expect(licenseUrl('CC BY-SA 4.0')).toBe('https://creativecommons.org/licenses/by-sa/4.0/')
    expect(licenseUrl('CC BY 2.0 kr')).toBe('https://creativecommons.org/licenses/by/2.0/kr/')
    expect(licenseUrl('CC0')).toBe('https://creativecommons.org/publicdomain/zero/1.0/')
  })

  it('has nothing to link for public domain or an unknown licence', () => {
    expect(licenseUrl('Public domain')).toBeNull()
    expect(licenseUrl('All rights reserved')).toBeNull()
    expect(licenseUrl(undefined)).toBeNull()
  })

  it('resolves every licence used in the built-in list, or it is public domain', () => {
    for (const b of withPhoto.filter((x) => x.credit)) {
      const ok = b.credit.license === 'Public domain' || licenseUrl(b.credit.license)
      expect(ok, `${b.city} / ${b.name}: ${b.credit.license}`).toBeTruthy()
    }
  })
})

describe('creditFor', () => {
  it('finds the credit for a built-in photo by its address', () => {
    const b = withPhoto.find((x) => x.credit)
    expect(creditFor(b.photo)).toEqual(b.credit)
  })

  it('owes nothing for an upload, an unknown link, or no photo', () => {
    expect(creditFor('data:image/jpeg;base64,AAAA')).toBeNull()
    expect(creditFor('https://example.com/mine.jpg')).toBeNull()
    expect(creditFor(undefined)).toBeNull()
    expect(creditFor(null)).toBeNull()
  })

  it('owes nothing for Sara’s own photos', () => {
    const own = withPhoto.filter((x) => x.own)
    expect(own.length).toBeGreaterThan(0)
    for (const b of own) expect(creditFor(b.photo)).toBeNull()
  })

  it('reads from the map it is given', () => {
    const credits = buildCredits([{ city: 'X', bakeries: [
      { name: 'A', photo: 'https://x/a.jpg', credit: { by: 'Ann', license: 'CC BY 4.0', url: 'https://x/a' } },
      { name: 'B', photo: 'https://x/b.jpg' },
      { name: 'C' },
    ] }])
    expect(credits.size).toBe(1)
    expect(creditFor('https://x/a.jpg', credits).by).toBe('Ann')
    expect(creditFor('https://x/b.jpg', credits)).toBeNull()
  })
})

// The licences are only honoured if nobody can add a photo without its credit.
describe('built-in photo rules', () => {
  it('every photo is either Sara’s own or carries a full credit', () => {
    for (const b of withPhoto) {
      const where = `${b.city} / ${b.name}`
      if (b.own) {
        expect(b.credit, where).toBeUndefined()
        continue
      }
      expect(b.credit, where).toBeTruthy()
      expect(b.credit.by, where).toBeTruthy()
      expect(b.credit.license, where).toBeTruthy()
      expect(b.credit.url, where).toMatch(/^https:\/\//)
    }
  })

  it('no licence forbids reuse (no NC, no ND)', () => {
    for (const b of withPhoto.filter((x) => x.credit)) {
      expect(b.credit.license, `${b.city} / ${b.name}`).not.toMatch(/NC|ND/)
    }
  })

  it('every photo shipped with the app has its file in public/seed', () => {
    const marker = '/bready/seed/'
    const shipped = withPhoto.filter((b) => b.photo.includes(marker))
    expect(shipped.length).toBeGreaterThan(0)
    for (const b of shipped) {
      const file = b.photo.split(marker)[1]
      const path = fileURLToPath(new URL(`../../public/seed/${file}`, import.meta.url))
      expect(existsSync(path), `${b.name}: ${file}`).toBe(true)
    }
  })

  it('no two bakeries share a photo address', () => {
    const seen = new Set(withPhoto.map((b) => b.photo))
    expect(seen.size).toBe(withPhoto.length)
  })
})
