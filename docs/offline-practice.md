# Offline personal practice

## Development result

All 49 backend and 33 client tests passed. The client production build and focused lint of the offline modules, App, AuthContext and Placement passed. The service worker contains the placement route assets, offline storage module, sync helper and navigation fallback. Testing used an isolated MongoDB instance and fake-indexeddb under Node. No browser was available for a real network-offline run. This change has not been deployed.

| Measurement | Result |
|---|---:|
| Reviewed questions | 3,540 |
| Topic sets / revision sets | 216 / 15 |
| UTF-8 bank response | 1,278,123 bytes |
| Lazy practice engine chunk | 14.42 kB, 5.21 kB gzip |
| Lazy storage UI chunk | 3.27 kB, 1.40 kB gzip |
| Main JS after build | 677.69 kB, 207.93 kB gzip |
| Workbox precache | 130 assets, 6,506.63 KiB |
| Prior precache | 127 assets, 6,482.62 KiB |

The precache increased by 24.01 KiB. The bank is fetched asynchronously after successful student verification and profile setup. It is excluded from the JS bundle. The server constructs the compact response once on first use from the validated bank files. A SHA-256 manifest check avoids repeat downloads. The payload measurement excludes browser-specific storage overhead, historical banks, attempts and cached assets. Settings reports estimated storage for the whole origin. Actual browser IndexedDB allocation, first paint and launch latency remain unmeasured.

## Storage and shell

Vite PWA generates Workbox precache entries for versioned static assets. An installed worker claims clients and uses index.html for navigation except API and isolated DSA paths. New workers wait for old clients to close. There is no runtime API response cache. Readiness requires a controlling worker, a cached shell and a committed validated bank.

The cf-personal-practice database uses idb with these stores.

| Store | Keys and contents |
|---|---|
| meta | Bank pointer and byte count, token digest grant, account preferences, last acknowledged sync and fallback leases |
| sets | Version to ordered category, chapter and set headers |
| questions | Version and set ID to an ordered set of questions |
| attempts | User ID and attempt UUID to local sessions, answers, question IDs, answer times, review flags, cursor, start, deadline, finish, revision and sync state |
| history | User and category to cached legacy progress and server attempt summaries |
| bookmarks | User and question ID to saved state |
| queue | User and attempt ID or bookmark key to the latest pending snapshot |

An update verifies the hash, 3,540 unique IDs, option/key structure, 231 sets and 72 chapters before committing the records and pointer in one transaction. Versions referenced by attempts are retained. Progress is derived from distinct positions and mapped by question ID across versions. Attempts created before local provisioning use the legacy server solver and require connectivity to reopen. New personal sessions use the shared solver locally once the bank is available. Mock feedback is withheld by the UI until completion. Anyone able to inspect the device can read downloaded keys. Reporting requires a connection.

## Identity and sync

A successful online check of an eligible student creates a seven-day local grant tied to the digest of the current saved token. Network failure can restore only the restricted practice and storage routes. A rejected session requires login. Signing out removes the token. Pending work is retained for the same account. IndexedDB is scoped by account in the UI and is not encrypted against local browser inspection. Clear data in Settings before handing a shared device to another person. Clearing removes this account's offline records and disables automatic downloads for it until a manual refresh. Shared bank versions needed by other accounts may remain.

Launch, focus, connectivity events and debounced local writes trigger synchronization. Web Locks serialize jobs across tabs with an IndexedDB lease fallback. Background Sync wakes open clients where supported. A closed application resumes authenticated sync on its next launch. The worker does not store a bearer token. Errors back off from two seconds up to two minutes. Acknowledgement checks UUID and revision before deleting a queue entry. Invalid, conflicting and stale-version entries remain locally flagged for review. There is no automatic migration of answers onto changed questions. Concurrent bookmark decisions use server arrival order with event UUID replay protection. The server stores client times as unverified personal data and independently grades answers. These records never feed official scores.

## Backend and rollout

The existing placement authorization and private no-store response policy wrap all new student endpoints under /api/placement/offline.

| Method and resource | Purpose |
|---|---|
| GET /manifest | Bank version, counts, bytes and verified account |
| GET /bank/:version | Compact personal practice data |
| GET /state | Current account's personal sessions and bookmarks |
| POST /sync | Up to 20 snapshots with per-item results, bounded body and 40 requests per minute per user in addition to global limits |
| POST /report | Existing question reporting for locally solved questions |

PersonalPractice has a unique compound index on user and uuid and an index on user and descending syncedAt. Existing bookmarks gain removal state and event IDs. The mentor controller queries only the assigned roster and shows finished personal attempt totals, answer totals and actual last server write separately from official metrics. The state endpoint currently returns all personal snapshots for one user. Large histories and bookmark event lists may eventually need pagination and compaction.

Use the [placement migration guide](placement-migration.md) for the underlying bank. Back up MongoDB and confirm the indexes before rollout. Deploy compatible endpoints before enabling the client. Serve the production build over HTTPS or localhost with navigation fallback and correct service worker scope. No production data was changed.

## Files

- Client dependencies and shell in client/package.json, client/package-lock.json, client/vite.config.js, client/public/practice-sync.js, client/src/App.jsx and client/src/context/AuthContext.jsx.
- New modules in client/src/offline/practice.js, Availability.jsx and Storage.jsx.
- Client pages in client/src/pages/Placement.jsx, Onboarding.jsx, Login.jsx, MentorDashboard.jsx and PrivacyPolicy.jsx.
- Backend in server/server.js, server/routes/placement.js, server/routes/offlinePractice.js, server/models/Placement.js, server/models/PersonalPractice.js and server/controllers/adminController.js.
- Tests in client/tests/offlinePractice.test.mjs, server/tests/placement.test.js and server/tests/mentor.test.js.

## Browser release checks still required

1. Serve the production build with the development API and use a fresh browser profile. Sign in as a student and verify the automatic bank download, worker control and 3,540 questions in Settings. Record storage and page timing. Confirm a second launch checks the manifest without downloading the bank again.
2. Disable network access at the browser or OS level. Navigate directly to each placement category and try both tabs. Submit an answer, bookmark and flag another, close and reopen the app and verify saved progress. Close during a one-minute mock and reopen after the deadline. Check that online-only routes remain inaccessible.
3. Restore connectivity with multiple tabs open. Interrupt a batch and confirm the retry creates one server record per attempt. Verify the mentor view with assigned and unrelated mentor accounts. Repeat with an expired token, reauthenticate and switch accounts.
4. Interrupt a bank upgrade and check the prior version remains usable. Publish a valid new bank and verify old attempts retain their original questions. Check clearing with pending work, low storage, Safari without Background Sync and a waiting service worker during an active session.
