## ADDED Requirements

### Requirement: Scores are backed up when signed in
The app SHALL keep every score on the phone and, when someone is signed in, also in their account.

#### Scenario: First sign-in with scores on the phone
- **WHEN** someone signs in on a phone that already has scores
- **THEN** those games are added to their account once, with no duplicates

#### Scenario: New phone
- **WHEN** they sign in on another phone
- **THEN** their scores appear there, joined with any games already on it

#### Scenario: Shared phone
- **WHEN** a second person signs in on a phone whose games were backed up to someone else
- **THEN** those games are not added to the second person's account

#### Scenario: No connection
- **WHEN** a score cannot reach the account
- **THEN** it stays on the phone, the header says "Not saved", and it is sent later
