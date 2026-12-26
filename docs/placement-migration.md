# CareerForge placement bank

## Development verification

An isolated MongoDB instance starting with 300 revision records inserted 3,240 questions across 72 chapters and 216 sets. A second run inserted zero. The final 231 sets contained 3,540 records. The three question files matched the ZIP by SHA-256. The placement test compared all stored question objects to the source files in order and checked existing revision documents, attempts and bookmarks across repeat imports.

| Bank | Chapters | New sets | New questions | Revision |
|---|---:|---:|---:|---:|
| Aptitude | 28 | 84 | 1,260 | 100 |
| Reasoning | 24 | 72 | 1,080 | 100 |
| Verbal | 20 | 60 | 900 | 100 |

The supplied editorial review describes AI review with faculty signoff pending. These are original practice items. The tests establish content fidelity, not independent correctness of the supplied answers.

## Migration and recovery

Run from the repository root. The dry run validates files and metadata locally without connecting to MongoDB. It does not inspect existing database conflicts.

```powershell
node server/seeds/placement.js --dry-run
```

For a dedicated development database, set SEED_MONGODB_URI securely with an explicit database name. Pause writes and use MongoDB Database Tools to take a backup on a drive with sufficient space. Keep the archive outside the repository and protect it as user data.

```powershell
$env:NODE_ENV = 'development'
$archive = Join-Path $HOME ("placement-" + (Get-Date -Format yyyyMMdd-HHmmss) + ".archive.gz")
mongodump --uri="$env:SEED_MONGODB_URI" --archive="$archive" --gzip
if ($LASTEXITCODE -ne 0) { throw 'Backup failed' }
mongorestore --archive="$archive" --gzip --dryRun --verbose
if ($LASTEXITCODE -ne 0) { throw 'Archive check failed' }
node server/seeds/placement.js --confirm-non-production
```

Verify counts and repeat the seed to confirm zero inserts. Existing IDs are insert-only. Investigate any unexpected counts or conflicting set positions before resuming writes. For rollback, restore into an **empty isolated instance** using the archive's original database name and verify it before switching the application back. Revert the corresponding application release too, since bundled data supports unseeded development. Preserve any later user activity before switching.

```powershell
mongorestore --uri="$env:EMPTY_RECOVERY_INSTANCE_URI" --archive="$archive" --gzip --stopOnError
```

The existing seed guard only permits development and test. Production deployment and backup are separate operations.

## Implementation

- `server/data/placement/topics/` contains the three reviewed banks, editorial and validation reports, and an answer-free catalog derived from the set headers. The migration checks this catalog against every set.
- `server/models/Placement.js` and `server/seeds/placement.js` validate the banks and upsert by original question ID. Chapter metadata stays inside question data and the catalog. No new chapter or set collections are needed. A unique setId/position index protects ordering. A user/setId/started index supports history. Attempts retain their existing positional answer arrays.
- `server/routes/placement.js` preserves the revision-only default. The bank=all query adds topic metadata. History uses a projected grading query for attempted sets. The solver reads one set at a time. Missing topic records trigger a fallback that parses one category file. Seed before serving traffic. Long histories remain unpaginated.
- `client/src/pages/Placement.jsx` and `Placement.css` add tabs, search, chapter expansion and progress. Stable IDs are also used by the [offline practice engine](offline-practice.md).
- `server/tests/placement.test.js` exercises both modes across all three categories. The placement integration test, three client clock tests, placement JSX lint and client production build passed. Browser layout and screenshots remain unverified.

Progress counts distinct answered positions per set. Accuracy uses the fraction of distinct graded questions answered correctly at least once. Active mocks contribute no grades. A set is complete when submitted attempts collectively cover every position. Average time divides elapsed seconds in finished attempts with answers by their total responses, including retakes. It includes idle time and is not a per-question stopwatch. Category totals are scoped to the selected tab.
