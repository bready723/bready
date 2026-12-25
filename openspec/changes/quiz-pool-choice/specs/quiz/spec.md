## ADDED Requirements

### Requirement: Pool choice before face, song and movie games
The player SHALL choose the pool before Who Is This? (Mix, Korean, Not Korean), Guess
the Song (Mix, Korean, Pop) and Guess the Movie (All, Korean, Not Korean), see how many items
it holds, and find the last choice selected next time. Songs and movies SHALL also offer the
periods 80s-90s, 2000s, 2010s and 2020s-now, of which one or more can be on; none = All.

#### Scenario: Korean 2000s songs
- **WHEN** Sara picks Korean and 2000s and taps Start
- **THEN** every song in the round is a Korean song that was a hit in 2000-2009

#### Scenario: Two periods at once
- **WHEN** 2010s and 2020s-now are both on
- **THEN** every movie in the round came out in 2010 or later

### Requirement: Familiar faces only
Faces marked `rare` SHALL never be drawn into a round.

#### Scenario: Rare face
- **WHEN** a round is built
- **THEN** it contains no face marked `rare`

### Requirement: Guess the Song by artist
The song picker SHALL offer "By artist", where one or more artists can be selected. A song counts for every artist credited on it. Lesser-known songs (`deep`) SHALL only be played in an artist game.

#### Scenario: Two artists
- **WHEN** the player picks Kanye West and Ariana Grande
- **THEN** only songs credited to either artist are drawn

#### Scenario: No artist picked
- **WHEN** no artist is selected
- **THEN** Start is disabled and the picker says "Pick an artist to start"

### Requirement: Rap section
The song picker SHALL offer "Rap", with the 2000s, 2010s and 2020s as decades, one or more at a time. It SHALL use non-explicit versions only and leave out songs unsuitable for a child.

#### Scenario: One decade
- **WHEN** the player picks Rap and 2010s
- **THEN** only songs marked rap from 2010-2019 are drawn
