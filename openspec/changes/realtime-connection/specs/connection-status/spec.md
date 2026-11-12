# Spec Delta

## Purpose

Defines the topbar indicator in Project Camp Web that tells users whether changes from their team appear live, without flashing during short network drops.

## ADDED Requirements

### Requirement: Status states
The topbar SHALL show the socket state: connected → a green dot and "Live" with the tooltip "Changes from your team appear at once."; reconnecting for 10 seconds or more → an amber dot and "Reconnecting" with the tooltip "Live updates paused. We are trying to reconnect."; disconnected after retries or offline → a grey dot and "Offline" with the tooltip "Live updates are off. Your changes still save." While connecting, or reconnecting for under 10 seconds, the indicator SHALL NOT change.

#### Scenario: Short drop
- **WHEN** the connection drops and comes back within 4 seconds
- **THEN** the indicator keeps showing "Live"

#### Scenario: Long drop
- **WHEN** the connection has been reconnecting for 10 seconds
- **THEN** the indicator shows "Reconnecting" with an amber dot

#### Scenario: Browser offline
- **WHEN** the browser goes offline and retries stop
- **THEN** the indicator shows "Offline" with a grey dot

### Requirement: Stable size
The indicator SHALL have a fixed width, so that a state change never moves other topbar items.

#### Scenario: Text length changes
- **WHEN** the text changes from "Live" to "Reconnecting"
- **THEN** no other topbar element moves
