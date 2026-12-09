# api-client Specification

## Purpose
Defines how Project Camp Web sends requests to the Project Camp API: cookie credentials, transparent session refresh, request tracing, one error shape, envelope unwrapping, cache defaults and global feedback for failed mutations.

## Requirements

### Requirement: Credentialed requests
Every API request SHALL be sent to `${NEXT_PUBLIC_API_URL}/api/v1` with `credentials: "include"` and, when it has a body, `Content-Type: application/json`. The web app SHALL NOT store tokens in `localStorage`, `sessionStorage` or JavaScript memory, and SHALL ignore tokens returned in response bodies.

#### Scenario: Cookies are sent
- **WHEN** any feature calls the API
- **THEN** the request is sent with credentials included

#### Scenario: Tokens in the body are ignored
- **WHEN** the login response body contains `accessToken` and `refreshToken`
- **THEN** no token value is written to any browser storage or kept in a variable

### Requirement: Transparent session refresh
When a request returns 401, the API client SHALL call `POST /users/refresh-token` and retry the original request one time. This SHALL NOT apply to `/users/login`, `/users/register` or `/users/refresh-token`. Only one refresh request SHALL run at a time. Requests that get 401 during a refresh SHALL wait for that refresh and then retry.

#### Scenario: Expired access token
- **WHEN** `GET /projects` returns 401 and the refresh returns 200
- **THEN** the client retries `GET /projects` one time and returns its data to the caller

#### Scenario: Parallel 401 responses
- **WHEN** three requests return 401 at the same time
- **THEN** the client sends exactly one refresh request and retries all three requests after it succeeds

#### Scenario: Login failure does not refresh
- **WHEN** `POST /users/login` returns 401
- **THEN** the client does not call the refresh endpoint and returns the error

#### Scenario: Refresh fails
- **WHEN** the refresh request returns 401
- **THEN** the original request fails with code `UNAUTHORIZED` and the app receives one "session ended" signal

### Requirement: Email-not-verified signal
When any response is 403 with `code: "EMAIL_NOT_VERIFIED"`, the API client SHALL emit an "email not verified" signal. The request SHALL still fail for its caller.

#### Scenario: Stale verified state
- **WHEN** a request returns 403 with code `EMAIL_NOT_VERIFIED`
- **THEN** the app receives the "email not verified" signal and the caller receives an error with that code

### Requirement: Request tracing headers
The tracing headers SHALL be controlled by one flag. The API CORS config allows both headers (BE-15, done), so the flag is on. With the flag off, no request SHALL carry `X-Request-Id` or `X-Socket-Id`, because the browser preflight would fail. With the flag on, every request SHALL carry an `X-Request-Id` header with a new UUID, and every mutating request (POST, PUT, PATCH, DELETE) SHALL carry `X-Socket-Id` with the current socket id when a socket is connected. It SHALL NOT carry `X-Socket-Id` when no socket is connected.

#### Scenario: Flag off
- **WHEN** the tracing flag is off and the app sends a PATCH while a socket is connected
- **THEN** the request carries neither `X-Request-Id` nor `X-Socket-Id`

#### Scenario: Request id
- **WHEN** the flag is on and two requests are sent
- **THEN** each has a different `X-Request-Id` UUID

#### Scenario: Socket id on mutations only
- **WHEN** the flag is on, a socket is connected with id `abc`, and the app sends a GET and a PATCH
- **THEN** only the PATCH carries `X-Socket-Id: abc`

### Requirement: Normalized errors
Every failed request SHALL reject with one error type that has `status`, `code`, `message`, `fieldErrors` and `formErrors`. The API always sends an `errors` array, which can be empty. A network failure SHALL have status `0` and code `NETWORK_ERROR`. Items in `errors[]` with a `field` SHALL go to `fieldErrors[field]`. String items and items without a field SHALL go to `formErrors`. Decisions SHALL use `code`, never `message`.

#### Scenario: Zod validation error
- **WHEN** the API returns 422 with `errors: [{ field: "title", message: "Task title is required" }]`
- **THEN** the error has `fieldErrors.title` equal to "Task title is required" and an empty `formErrors`

#### Scenario: Mongoose validation error
- **WHEN** the API returns 400 with `errors: ["Name is too short"]`
- **THEN** the error has `formErrors` equal to `["Name is too short"]`

#### Scenario: Network failure
- **WHEN** the API cannot be reached
- **THEN** the error has status `0` and code `NETWORK_ERROR`

### Requirement: Server errors map to form fields
The web app SHALL provide one helper that puts each `fieldErrors` entry on the form field with the same name, and puts the remaining messages in the form error area.

#### Scenario: Field and form errors
- **WHEN** a form receives an error with `fieldErrors.name` and one `formErrors` entry
- **THEN** the name field shows its message and the form error area shows the other message

### Requirement: Envelope is unwrapped before features use data
Feature data functions SHALL return the `data` field of the success envelope as a domain type. Hooks and components SHALL NOT read `statusCode`, `success` or `message` from responses.

#### Scenario: Unwrapped data
- **WHEN** the API returns `{ "statusCode": 200, "success": true, "message": "Success", "data": { "project": { ... } } }`
- **THEN** the feature function returns the project

### Requirement: One shape for paginated lists
Feature data functions for paginated endpoints SHALL return `Page<T> = { items: T[]; pagination: Pagination }`. The API returns the array under a resource name (`projects`, `tasks`, `notes`) next to `pagination`; one shared helper SHALL rename it to `items` (D-18).

#### Scenario: Task list
- **WHEN** the API returns `data: { tasks: [t1], pagination: { page: 1, limit: 20, total: 1, totalPages: 1, hasNextPage: false, hasPrevPage: false } }`
- **THEN** the feature function returns `{ items: [t1], pagination: { ... } }`

### Requirement: Query cache defaults
The query cache SHALL use: stale time 30 seconds, garbage-collection time 5 minutes, refetch on window focus and on reconnect, and retry 2 times for network errors and 5xx errors and 0 times for 4xx errors.

#### Scenario: No retry on 404
- **WHEN** a query fails with 404
- **THEN** the query is not retried

#### Scenario: Retry on 503
- **WHEN** a query fails with 503 two times and then succeeds
- **THEN** the query shows the data

### Requirement: Global mutation error feedback
Unless a mutation handles the error itself, a failed mutation SHALL show these toasts: status 0 → "The server did not respond. Try again."; 403 (not `EMAIL_NOT_VERIFIED`) → "You do not have permission to do this.", and then invalidate the project and member queries of the current project; 429 → "Too many requests. Wait one minute and try again."; 5xx → "Something went wrong. Try again." Error toasts SHALL close after 6 seconds, success toasts after 3 seconds, and toasts with "Undo" after 5 seconds.

#### Scenario: Permission changed
- **WHEN** a mutation returns 403 with code `FORBIDDEN`
- **THEN** the toast "You do not have permission to do this." shows and the project and member data refetch

#### Scenario: Rate limited
- **WHEN** a mutation returns 429
- **THEN** the toast "Too many requests. Wait one minute and try again." shows
