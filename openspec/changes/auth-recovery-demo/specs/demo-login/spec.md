# Spec Delta

## Purpose

Lets reviewers try Project Camp in one click with a seeded demo account, so they see a project with data in under 2 minutes.

## ADDED Requirements

### Requirement: Try the demo
When both demo environment variables are set, the login screen SHALL show a "Try the demo" button. It SHALL log in with the demo credentials and go to `/projects`. When the variables are missing, the button SHALL NOT show.

#### Scenario: Reviewer tries the demo
- **WHEN** a reviewer selects "Try the demo"
- **THEN** the reviewer lands on `/projects` and sees the demo project

#### Scenario: Demo not configured
- **WHEN** the demo variables are not set
- **THEN** the login screen has no "Try the demo" button

#### Scenario: Demo login fails
- **WHEN** the demo login returns an error
- **THEN** the login form shows the same error feedback as a normal login
