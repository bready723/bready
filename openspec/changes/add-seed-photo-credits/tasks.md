## 1. Implementation
- [x] 1.1 Add 32 photos to `public/seed/` (max 1000 px) and attach them in `src/lib/seed.js`.
- [x] 1.2 Add `credit` to every third-party photo (32 new + 11 existing) and `own: true` to Sara's four.
- [x] 1.3 `src/lib/credits.js`: `creditFor(photo)` and `licenseUrl(license)`.
- [x] 1.4 `src/components/PhotoCredit.jsx`, shown in `DiscoverDetail.jsx` and `BakeryDetail.jsx`.

## 2. Tests
- [x] 2.1 Every built-in photo is own or fully credited; no NC/ND; shipped files exist.
- [x] 2.2 `creditFor` and `licenseUrl` behaviour.
- [x] 2.3 Coverage stays above the pre-commit threshold.

## 3. Verify
- [x] 3.1 `npm test` passes.
- [x] 3.2 In the browser: credit shows on a Discover page and on a ranked bakery; none on Sara's own photos.
