# CareerForge online practice rollback

## Safety and scope

The local backup branch **backup/offline-practice-20261226** points to **b0419cf**, a snapshot of 7efd3ba plus all 28 modified and untracked project files present before the rollback. It was verified against the working tree using a separate Git index. This is a code snapshot. It contains no browser storage or database backup.

The rollback removes automatic question downloads, IndexedDB practice, offline grants, the queue processor, background sync worker, storage UI, dedicated routes and model, and the direct idb, fake-indexeddb and jsdom dependencies. Workbox can still use idb transitively. The existing installable PWA, online Google sign-in, role policy, chapter bank, mixed revision, practice and personal mock tests remain.

The application no longer opens, changes or deletes the cf-personal-practice database. Unsent work remains local to the original browser profile and origin. It will not upload or appear in online history. Avoid clearing site data, deleting the browser profile or changing origins before recovery. Browser eviction remains possible. A future recovery tool should read the original attempts, bookmarks, history, queue and associated bank metadata in a read-only transaction, isolate the authenticated owner and reconcile IDs before any import. No such import was performed.

No live MongoDB migration or deletion was performed. The online placement routes use the existing attempts collection and also read prior personalpractices records for the authenticated user. Reopening an unfinished prior attempt preserves its answers and cursor. Explicit edits use a revision check and stay in that record. New attempts use the normal online collection. Mentor summaries retain their assignment filter. Existing bookmark removal markers are respected.

## Service worker

Restored Vite PWA auto-update. The built worker calls skipWaiting, clientsClaim and cleanupOutdatedCaches. It has no practice sync import and excludes API navigation from the SPA fallback. Activation refreshes versioned assets without purging IndexedDB. Already-open pages may retain their old JavaScript until reopened online. Native service-worker activation on a previously installed browser was not tested.

## Measurements

| Metric | Before | After |
|---|---:|---:|
| Main JavaScript, bytes | 679,273 | 674,115 |
| Main JavaScript, gzip bytes | 206,639 | 205,275 |
| All JavaScript chunks, bytes | 5,645,347 | 5,617,378 |
| Sum of gzipped chunks, bytes | 1,396,537 | 1,386,550 |
| Placement chunk, bytes | 23,567 | 22,646 |
| Precache entries | 130 | 127 |
| Precache KiB | 6,511.80 | 6,484.01 |
| Initial application API GETs | 7 | 3 |
| Initial API response body bytes | 1,379,441 | 56,310 |

The API comparison used the first 3.5 seconds of a fresh authenticated aptitude visit in production Vite preview, with JSDOM, an isolated local Express API and temporary MongoDB. Before rollback, one account request, three category requests and three offline requests were recorded. After rollback, one account and two category requests remained. No background sync or bank request occurred. Totals use response Content-Length, excluding static assets, headers, browser preflight and third-party traffic. These measurements do not establish real-browser loading time.

## Verification

- 49 backend and 32 remaining client tests passed. The production build and focused frontend lint passed.
- Placement tests checked all stored question objects across 72 chapters and 231 sets, including all 300 revision questions. All three online categories, mock grading, attempt ownership, bookmarks, prior history, retry-safe seeding and removal of the offline routes passed. The seed dry run validated 3,540 records.
- The production preview rendered the assigned mentor roster and admin user dashboard with test accounts and saved an online practice answer. Google login was tested through the HTTP integration suite with a simulated Google verification response. Live Google OAuth and native Chrome were not tested. DSA, code execution, contests and POTD were covered by regression tests.
- During validation an independent Git operation committed 81102a7 on main. Local reflogs recorded pushes to origin/main and production/main. No push, deployment or remote correction was initiated by the assistant. That commit included a temporary comparison harness, removed locally after use. Remote deployment status was not checked.
