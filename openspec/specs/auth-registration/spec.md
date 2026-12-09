# auth-registration Specification

## Purpose
Defines how a new user creates a Project Camp account, the validation rules that match the backend, and the hand-off to email verification.

## Requirements

### Requirement: Registration form and validation
The `/register` page SHALL show Email, Username, Password, Confirm password, a "Create account" button and a "Log in" link. It SHALL validate on blur first, then on change after the first error, with these rules and messages. Email must be valid: "Enter a valid email." Username needs 3 or more characters and shows in lowercase: "Use 3 or more characters." Password needs 6 or more characters: "Use 6 or more characters." Confirm password must equal Password: "The passwords do not match." Text fields SHALL be trimmed before submit. The submit button SHALL NOT be disabled because of client errors.

#### Scenario: Short username
- **WHEN** the user enters `ab` as username and leaves the field
- **THEN** the field shows "Use 3 or more characters."

#### Scenario: Mismatched passwords
- **WHEN** the confirm password differs from the password and the user submits
- **THEN** the confirm field shows "The passwords do not match." and no request is sent

#### Scenario: Username shown in lowercase
- **WHEN** the user types `Rafi`
- **THEN** the field shows `rafi` and the request sends `rafi`

### Requirement: Verification after registration
After `POST /users/register` returns 201, the app SHALL NOT log in, and SHALL NOT show a toast. It SHALL go to `/verify-email?email=<email>`. The API creates no session for an unverified user (D-16).

#### Scenario: New account
- **WHEN** a user registers with `new@example.com` and valid, unused details
- **THEN** no login request is sent, no cookies are set, and the user lands on `/verify-email?email=new%40example.com`

### Requirement: Registration errors
409 SHALL show the form error "This email or username is already in use." 422 SHALL show the field errors from the response.

#### Scenario: Duplicate email
- **WHEN** the register request returns 409
- **THEN** the form shows "This email or username is already in use."

### Requirement: Register page is static
The `/register` page SHALL be prerendered, and its HTML SHALL contain the form.

#### Scenario: HTML contains the form
- **WHEN** a client fetches `/register` with JavaScript off
- **THEN** the HTML contains all four fields and the "Create account" button
