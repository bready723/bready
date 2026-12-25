# Quiz score backup

## Why
Quiz scores lived only on one phone (Sara, 2026-12-25). Her daughter plays on her own phone
and should be able to sign in and keep her scores when the phone changes.

## What changes
- Signed in: every finished game is also saved to the account (`quiz_scores`), and scores from
  the account appear on any phone signed in to it. Games already on the phone are sent too.
- Signed out: nothing changes; scores stay on the phone.
- Each person can read and write only their own rows (row-level security).
- Not included: a family scoreboard.
