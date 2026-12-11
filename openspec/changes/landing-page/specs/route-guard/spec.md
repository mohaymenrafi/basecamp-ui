# Spec Delta

## MODIFIED Requirements

### Requirement: Root route
The route `/` SHALL render the public landing page for every visitor, logged in or not. It SHALL NOT redirect and SHALL NOT check the session (PRD 9.1, FR-LAND-03).

#### Scenario: Logged-out visitor opens the root
- **WHEN** a logged-out user opens `/`
- **THEN** the landing page shows and stays

#### Scenario: Logged-in user opens the root
- **WHEN** a logged-in user opens `/`
- **THEN** the landing page shows and stays
