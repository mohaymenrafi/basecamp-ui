# api-contract-pipeline Specification

## Purpose
Defines how Project Camp Web gets its API types and SDK functions from the backend OpenAPI spec, so that a contract change shows up as a visible diff and a type error.

## Requirements

### Requirement: Pinned spec download
`pnpm api:pull` SHALL download the spec from `API_SPEC_URL` to `openapi/openapi.json`. It SHALL exit with a non-zero code and leave the old file unchanged when the download fails.

#### Scenario: Successful pull
- **WHEN** a developer runs `pnpm api:pull` with a reachable `API_SPEC_URL`
- **THEN** `openapi/openapi.json` contains the downloaded spec

#### Scenario: Unreachable spec URL
- **WHEN** the spec URL returns an error
- **THEN** the command fails and `openapi/openapi.json` is unchanged

### Requirement: Generated types and SDK
`pnpm api:generate` SHALL generate TypeScript types, SDK functions and the fetch client from `openapi/openapi.json` into `src/api/generated`. The generated output SHALL be committed. Nobody SHALL edit it by hand, and it SHALL NOT include generated TanStack Query hooks or keys.

#### Scenario: Regeneration is deterministic
- **WHEN** a developer runs `pnpm api:generate` twice without changing the spec
- **THEN** `git diff` shows no change in `src/api/generated`

#### Scenario: Contract break is visible
- **WHEN** the spec renames a field that a feature uses and the developer regenerates
- **THEN** `pnpm typecheck` fails at the place that uses the old field

### Requirement: Short domain type names
The web app SHALL expose the generated domain types under the PRD 7.4 names (`ID`, `ProjectRole`, `TaskStatus`, `Avatar`, `UserSummary`, `CurrentUser`, `Project`, `ProjectListItem`, `Member`, `SubtaskCount`, `Task`, `TaskListItem`, `TaskDetail`, `Subtask`, `Note`, `Pagination`, `Page<T>`) from one module. Generated names that differ (for example `UserRef`, `User`, `ProjectMember`) SHALL be aliased there. No component SHALL read `_id`.

#### Scenario: Feature imports a type
- **WHEN** a feature needs the task type
- **THEN** it imports `Task` from the shared types module, not from the generated folder
