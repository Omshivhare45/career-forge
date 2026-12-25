# CareerForge execution guide

## Migration and file inventory

Previously the React Monaco IDE, sheet workspace and practice controllers used separate paths through Judge0. Per-case requests, repeated compilation, browser fan-out and sleeps made latency unpredictable. There was no durable shared quota. Client-provided verdicts on the manual submission path could bypass judging. Public sheet fixtures shipped with the UI cannot be treated as secret.

Modified files, relative to the repository root

- Configuration and operations: .env.example, README.md, docker-compose.yml, render.yaml, server/server.js
- Client: client/src/api/axios.js, client/src/pages/Ide.jsx, client/src/features/dsa/components/{CodeWorkspace,SheetTestPanel}.jsx, client/src/features/dsa/hooks/useDSATopic.js
- Backend: server/controllers/{code,contest,progress,submission}Controller.js, server/routes/{code,submission}Routes.js, server/models/{SheetAttempt,Submission,User}.js, server/services/{codeHarnessService,codeRunnerService,progressService,sheetJudge}.js
- Tests: server/tests/{databaseSafety,guestAccess}.test.js

New files are EXECUTION.md, server/services/execution/{budget,languageMapping,onlineCompiler,queue,verdictMapper}.js, server/scripts/executionCapacity.js and server/tests/{execution,executionQueue}.test.js.

## Request lifecycle

Authenticated Express handlers validate language, size and problem access. Run and preview support custom input and public samples. Only server-selected suites award judged credit. Student submission imports now go through judging. Administrative imports remain trusted. Legacy topic completion and browser exercises are separate learning records.

The client sends Prefer: respond-async and follows HTTP 202 receipts via GET /api/code/executions/:id under the same account. Older callers wait up to 25 seconds and must handle 202 for longer jobs. POST /api/code/sheet-preview replaces browser fan-out. GET /api/code/sheet-history returns the owner's latest 100 attempts. Keep the existing /api/code/{execute,run,judge,submit} and /api/progress/sheet-attempt clients. Client-defined judge tests are previews only.

MongoDB executionJobs holds the work, cursor and lease. Unique active-owner and capacity slots prevent double clicks and bound backlog. A worker takes one case or a small same-source batch per turn and returns unfinished jobs to the queue. Atomic executionUsage reservations cover rolling rates, concurrency and UTC monthly usage across workers. Refusals with Retry-After can be rescheduled with bounded backoff. Ambiguous sends and expired recording leases fail closed to avoid duplicate executions or writes. Unsent stale claims can resume. Terminal jobs drop work payloads and expire after about 24 hours. Persistent submission history has separate retention.

## Provider contract

Verified against the [migration table](https://onlinecompiler.io/migrate-from-judge0), [native tests](https://onlinecompiler.io/docs/run-tests) and [limits](https://onlinecompiler.io/docs/limits) on 2026-12-15.

- HTTPS host api.onlinecompiler.io. POST /api/judge0/submissions?wait=true&base64_encoded=true&fields=* uses X-Auth-Token for standalone runs and generated per-case harnesses. IDs are C++ 105, Java 91, Python 113 and JavaScript 102.
- Native POST /api/run-tests/ uses raw Authorization, compiler names g++-15, openjdk-25, python-3.14 and nodejs-24, trim comparison and configurable limits (1?30 seconds and 16?512 MB, defaulting to 2 seconds and 512 MB). Same-source tests can share a request. Hidden results expose no input, expected answer or diagnostics. Runtime and memory are shown when available.
- GET /api/usage/ uses raw Authorization. A successful free-plan check is cached for one minute. Unrecognized limits block execution. Replace createProvider with another configured adapter implementing execute(language, tasks) to change engines. Preserve ordered per-case verdicts and cost accounting.
- AC requires all required cases. WA, CE, RTE, OLE, TLE and MLE are judged failures. IE covers infrastructure errors. Queued and Processing are intermediate states. Only explicit native memory-limit verdicts produce MLE. A kill signal alone is reported as a runtime error. Runtime totals and memory peaks cover measured visible cases. The provider handles Java startup allowance. Queue and compilation durations are not reported as execution time.

## Qualification and capacity

Run node --test server/tests/*.test.js from the root with an available MongoDB Memory Server binary. 34 passed using MongoDB 4.4.29 and mocked provider calls. Coverage includes verdicts, hidden output, duplicates, concurrency, retries, outage, recovery and deadline handling. The queue test admitted 100 concurrent owners, rejected owner 101 and checked the initial worker concurrency. Client production build passed. Existing ESLint findings in CodeWorkspace and useDSATopic remain (18 errors and 4 warnings total). No provider key was available for a live test.

The [free account](https://onlinecompiler.io/docs/limits) allows 100,000 runs per UTC month, 60 per minute, 32 pending and four running across all keys. Each case costs one run even in a batch. Budget for compilation and runtime failures. Reservations may overcount refusals. One custom run costs one. Public previews cost the number of cases executed. The five contest suites cost up to 7, 7, 7, 11 and 6 runs respectively. One pass through all five costs 38, or 3,800 for 100 entrants. The local 95,000 cap allows 2,500 such sets before practice, retries or previews.

Run node server/scripts/executionCapacity.js to reproduce this scheduling simulation. One simultaneous submission per person, balanced suites, all tests run, no other traffic. Times are seconds until the last result under assumed per-case service times.

| Entrants | Runs | 1 second | 5 seconds |
|---:|---:|---:|---:|
|5|38|13.2|65.2|
|10|76|68|105.6|
|50|380|373.2|475.6|
|100|760|792|950.6|


At 55 starts/minute and 7.6 cases per submission, sustained throughput is about 7.2 submissions/minute, or five for 11-case problems. Four slots at five seconds each yield at most 48 starts/minute. Pilot with four simultaneous contestants and minimal other traffic. Measure actual queue delay before increasing. Registration for 50-100 does not imply timely judging at that concurrency. IDE and practice share capacity. Server receipt time controls deadline eligibility. Registered users can see post-close standings refresh every 15 seconds. Treat results as provisional until queued work finishes.

## Deployment and risks

1. Use persistent shared MongoDB with index creation permissions and synchronized server clocks. Keep the database and backend source private. Active jobs contain source and test data. OnlineCompiler receives code and inputs. Only the five current contest exercises gained additional private fixtures. Add server-only tests for each future contest problem.
2. Set ONLINECOMPILER_API_KEY only in server/.env locally or as a backend secret in Render or the Compose deployment environment. Use a dedicated free account with billing disabled. Remove legacy Judge0 settings. Without a key execution is unavailable. Never use a VITE_ variable. Keep these defaults or lower them as needed for other traffic.

       EXECUTION_MONTHLY_LIMIT=95000
       EXECUTION_RUNS_PER_MINUTE=55
       EXECUTION_CONCURRENCY=4
       EXECUTION_USER_RUNS_PER_MINUTE=32
       EXECUTION_QUEUE_SIZE=100
       CONTEST_COOLDOWN_SECONDS=10

3. Deploy the backend first, check /api/health and authenticated /api/code/status, then deploy the client production build and refresh cached clients. No Redis, separate worker service or new package is required. Keep a backend process awake during events.
4. Before opening registration, run one authenticated IDE Python print(42) smoke test. Expect 42 and verify the usage delta. Check native judging with a known fixture separately. Compare admin reservations with provider usage and monitor 429s, failures and oldest queued age. Shared account activity and plan changes can invalidate local estimates.
5. On outage pause submissions and let workers drain before rollback. Preserve MongoDB usage and attempts. Investigate uncertain results before manual resubmission. A crash between separate history and progress writes may require reconciliation. No exactly-once guarantee spans MongoDB and external HTTP. Restore a compatible backend and client together and avoid replaying pending jobs against another provider.
