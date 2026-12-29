## Why

Most built-in (Discover) bakeries had no photo, so the list looked empty and a bakery ranked from it started without a picture. Free-licence photos exist for 32 of them, but nearly all are Creative Commons BY / BY-SA: they may be used only if the photographer and the licence are shown. The app had nowhere to show that.

## What Changes

- 32 built-in bakeries get a photo, shipped with the app in `public/seed/`.
- Every built-in photo that is not Sara's own carries a credit (photographer, licence, source page). The 11 Wikimedia photos already in the list get their credits too.
- The bakery page (from Discover, and after ranking) shows "Photo: name · licence" under the photo, linking to the source and the licence.
- A test fails if a built-in photo is added without a credit, or with a licence that forbids reuse.

## Capabilities

### New Capabilities
- `seed-photo-credits`: which built-in photos need a credit and where the app shows it.

### Modified Capabilities
<!-- none -->

## Impact

- Code: `src/lib/seed.js` (data), new `src/lib/credits.js`, new `src/components/PhotoCredit.jsx`, `src/screens/DiscoverDetail.jsx`, `src/screens/BakeryDetail.jsx`, `src/styles.css`.
- Assets: 32 JPEGs in `public/seed/` (about 4.4 MB in total, loaded only when shown).
- Data/sync: none. No new field is stored or synced.
- Tests: new `src/lib/credits.test.js`.
