import { creditFor, licenseUrl } from '../lib/credits.js'

// "Photo: name · licence" under a built-in bakery photo. Renders nothing for a
// photo that owes no credit (a person's own upload, or one of Sara's).
export default function PhotoCredit({ photo }) {
  const credit = creditFor(photo)
  if (!credit) return null
  const licence = licenseUrl(credit.license)
  return (
    <p className="photo-credit">
      Photo:{' '}
      <a href={credit.url} target="_blank" rel="noopener noreferrer">{credit.by}</a>
      {' · '}
      {licence ? (
        <a href={licence} target="_blank" rel="noopener noreferrer">{credit.license}</a>
      ) : (
        credit.license
      )}
    </p>
  )
}
