## ADDED Requirements

### Requirement: Built-in photos carry a credit
Every built-in bakery photo SHALL be either marked as Sara's own or carry a credit with the photographer, the licence and the source page. Licences that forbid commercial use or changes (NC, ND) SHALL NOT be used.

#### Scenario: A photo is added without a credit
- **WHEN** a built-in bakery has a `photo`, is not marked `own`, and has no complete `credit`
- **THEN** the test suite fails

#### Scenario: A photo with a non-commercial licence is added
- **WHEN** a built-in bakery's credit names an NC or ND licence
- **THEN** the test suite fails

### Requirement: The credit is shown with the photo
The bakery page SHALL show "Photo: <photographer> · <licence>" directly under a built-in photo that carries a credit, with the photographer linking to the source page and the licence linking to the licence text when one exists.

#### Scenario: Built-in bakery opened from Discover
- **WHEN** a built-in bakery with a credited photo is opened from Discover
- **THEN** the credit line is shown under the photo

#### Scenario: Built-in bakery after it is ranked
- **WHEN** a person ranks a built-in bakery and opens it from My rankings
- **THEN** the same credit line is shown under the photo

#### Scenario: A person's own photo
- **WHEN** the photo is one the person uploaded, or one of Sara's own
- **THEN** no credit line is shown
