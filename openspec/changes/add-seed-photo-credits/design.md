## Context

Built-in bakeries live in `src/lib/seed.js`. When one is added to the wishlist or ranked, its `photo` address is copied onto the person's own record (`WantToTry.jsx`, `App.jsx`) and synced to the cloud. Only fields the cloud table knows about survive that trip.

## Goals / Non-Goals

- Goal: honour the licences — the credit is visible wherever a built-in photo is shown large.
- Goal: make it impossible to add a built-in photo without its credit.
- Non-Goal: credits under list thumbnails (each opens the page that carries the credit).
- Non-Goal: any change to ranking, storage, sync, or people's own uploaded photos.
- Non-Goal: non-commercial (NC) or no-derivatives (ND) photos; they stay out.

## Decisions

- **Look the credit up by photo address, do not store it on the bakery.** A `credit` field copied onto a ranked bakery would be dropped by sync (no column for it) and would be missing for anyone who ranked the bakery before this change. The photo address is already copied and synced, so `creditFor(photo)` works for old and new records alike with no schema change.
- **Ship the photos with the app** (`public/seed/`, full `https://bready723.github.io/bready/seed/…` address) rather than hot-linking Flickr/Wikimedia. Hot-linked addresses can change or be rate-limited; a full address is needed because a value without a scheme is read as a private storage path (`isStoragePath`).
- **`own: true` marks Sara's photos.** The rule is then simple to test: every photo is `own` or has a `credit`.
- Photos are resized to at most 1000 px (allowed by BY and BY-SA; a resized copy stays under the same licence).

## Risks

- A photographer could ask for removal: delete the `photo`/`credit` on that line and the file.
- If the site ever moves off `bready723.github.io`, the addresses in `seed.js` (and copies on ranked bakeries) must be migrated.
