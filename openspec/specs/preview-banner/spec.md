# preview-banner Specification

## Purpose
Tells people who open a preview deploy that login works only on the production domain, because preview URLs are cross-site for the API cookies.

## Requirements

### Requirement: Preview builds show a banner
When the build environment is `preview`, every page SHALL show the banner "Preview build. Login works only on the production domain." The banner SHALL NOT show in `local` or `production`. It SHALL NOT shift content after first paint.

#### Scenario: Preview deploy
- **WHEN** a user opens a preview deploy
- **THEN** the banner text shows at the top of the page

#### Scenario: Production deploy
- **WHEN** a user opens `https://camp.mhrafi.dev`
- **THEN** no banner shows
