# Verification results

Date: December 1, 2026.

## Code checks

TypeScript checking and the production build passed. All 12 API integration tests passed against the actual request handler and generated SQL migration in isolated SQLite databases. The tests cover password salts and verification, normalized registration, duplicate and invalid account rejection, parameterized login and SQL injection attempts, session rotation and expiry, anonymous access rejection, cross-origin and CSRF protection, account isolation, profile ownership, RSVP persistence and cancellation, resource bookmarks, logout, calendar output, authentication rate limits, and request size limits.

## Browser checks

The published website was opened anonymously after the owner authorized public access. The following were observed in the browser:

- Home, Our Chapter, Events, all four event details, Resources, Join, Sign In, the protected dashboard entry, and the custom not-found page rendered successfully.
- The Events category filter reduced the list to one Career event. A search with no matches displayed the empty state, and Clear filters restored all four events.
- The Resources Development filter displayed three items. Typing `git` character by character left the search value intact and displayed one resource.
- The sample `.ics` calendar downloaded through the event page.
- An anonymous RSVP action redirected to Sign In with the correct return path.
- Direct access to `/dashboard` displayed the sign-in requirement and no private profile information.
- The homepage document width did not exceed the desktop viewport.

The hosted D1 database binding was inspected and contains the expected `members`, `sessions`, `rsvps`, `bookmarks`, and `auth_attempts` tables.

## Evidence and limits

Thirteen original JPEG captures are included: twelve full-page page captures and one homepage viewport preview. Each full-page image was visually inspected. The dashboard image intentionally shows its signed-out state. Authenticated browser account flows were not exercised; their behavior is covered by the API integration tests. No user credentials or private member records are included in the screenshots.

The managed local preview service was unavailable, so browser evidence was captured from the deployed site. Device emulation was unavailable; the responsive CSS is implemented, but no mobile-device visual pass is claimed. The backend tests use SQLite and do not claim to be a production network test.
