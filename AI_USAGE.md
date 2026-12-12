# AI Usage Record

## Purpose and ownership

SoccerScore is an individual university assignment. AI assistance supports planning and implementation; the student remains responsible for understanding, reviewing, testing, and explaining all submitted work.

## Tools used

- **Codex (GPT-6), OpenAI** — used in this project conversation for assistance with planning/documentation and repository setup. No external AI service or code-generation tool is recorded here.

## Assistance provided

- Helped structure development guidance around the supplied SoccerScore blueprint and technology stack.
- Helped create the requested core folder structure with empty-directory `.gitkeep` placeholders; no application features were implemented as part of that setup.
- Helped prepare project-level agent instructions, README, development status tracker and safe environment template. Record future assistance below as it occurs.

## Developer verification responsibilities

The student must inspect and understand generated changes, validate all behavior and API integrations against official documentation and real responses, run required type/lint/test/device checks, correct issues, and ensure the final submission accurately describes what is implemented. AI output is not evidence that a task, test, endpoint, or acceptance criterion passed. Do not include tokens, passwords, private keys, or sensitive API responses in prompts or this file.

## Genuine AI errors and developer corrections

No specific AI-generated implementation error or developer correction has been reported or verified for this project at the time of this record. Do not invent examples. Add entries only when an actual error and corresponding developer correction occur.

| Date | Task / AI output | Actual error (evidence) | Developer correction | Verification |
|---|---|---|---|---|
| — | No verified entries yet | — | — | — |

## Future assistance log

| Date | Task | AI assistance | Developer verification / changes |
|---|---|---|---|
| 2026-12-11 | T03 — Authentication implementation | Codex generated the DummyJSON RTK Query operations and response allowlisting, form schemas/screens, auth state and protected navigation, SecureStore session utilities, Home/Settings auth integration, and focused Jest tests. No dependencies or credentials were added. | Typecheck, lint, Jest, format check, Expo Doctor and Android bundle export were run; see [DEVELOPMENT_STATUS.md](./DEVELOPMENT_STATUS.md). Manual Expo Go authentication/session testing is still pending. No specific developer correction to AI-generated implementation has been reported. |

Continue adding dated entries for meaningful assistance. Keep the record factual and concise.

## T04 assistance — 2026-12-12

Final verification follow-up: the developer reported 26/26 successful Expo Go checks using public test key 123; Codex did not perform these device tests. Codex applied full-project Prettier formatting, reran the requested checks, reverified five club-list requests and one club-detail request via HTTP, documented the public test key, and confirmed `.env` is ignored and untracked. All checks except Expo Doctor passed; Doctor still reports 19/20 because Expo 58.1.2 is installed instead of expected ~58.1.3. No dependency upgrade was performed. Earlier pending-device/formatting notes below describe the initial implementation run and are superseded by this follow-up.

Codex implemented TheSportsDB league-club and club-detail RTK Query operations, runtime validation and normalized domain models, URL validation, Home discovery sections, reusable cards/badge fallback, ID-based club details, and 27 focused mapping/URL unit tests. Only verified endpoint contracts were used; no production mock data, dependencies or credentials were added. Authentication code and the master blueprint were preserved.

Codex ran typecheck, lint, Jest, formatting checks, Expo Doctor, Android export and diff checks. Final typecheck, 40 tests (including 13 existing auth tests), lint and Android export passed; full formatting flags 23 unchanged files and Expo Doctor reports an installed Expo patch mismatch. T04-only formatting passed. See [DEVELOPMENT_STATUS.md](DEVELOPMENT_STATUS.md) for evidence and limitations. Live API/device verification remains pending public API configuration and developer testing; no device results are claimed.

During verification, Codex's initial optional-field schema rejected missing values; a new test detected this and Codex corrected the schema. Typecheck also detected missing explicit Jest imports and a nullable FlatList empty-component value, which Codex corrected. These are actual AI self-corrections, not developer-reported corrections. No new developer correction has been reported. The student remains responsible for reviewing the implementation and performing the pending Expo Go acceptance checks.

## T05 assistance — 2026-12-12

Codex implemented a typed progressive-discovery controller, RTK Query requester/hook, All Leagues selection, scroll/load-more gating, footer states, stable ID deduplication, forced refresh, same-league retry and stale-response protection. RTK Query remains the remote-cache owner; no new dependency, production mock data or later feature was introduced.

Codex authored 19 tests against the real controller and RTK Query adapter/cache (mock HTTP only in tests). Final verification: typecheck, lint, 59 tests, full formatting, Expo Doctor 20/20, Android export and diff check passed. See [DEVELOPMENT_STATUS.md](DEVELOPMENT_STATUS.md). Working-tree line endings were normalized in ten otherwise unchanged files; no unrelated tracked content changes resulted.

Actual self-corrections: the initial hook parameter incorrectly used a numeric user ID, caught by TypeScript and corrected to the existing string model. The initial adapter test left a timer alive after teardown; test-owned fake timers/cleanup corrected the nonzero Jest exit. These were Codex corrections, not developer-reported fixes. No T05 device checks were performed by Codex. Developer manual verification and lecturer approval of non-native pagination remain pending; the student must review and explain the implementation.

## T06 assistance — 2026-12-12

Codex implemented the typed club-favourite model, per-user versioned AsyncStorage adapter and validation, Redux favourites slice, authenticated-account hydration, serialized persistence, heart controls for discovery/club detail, and the Favourites list. Storage contains only the compact allowlisted favourite summary; credentials, tokens and provider response objects are excluded. No dependencies or application APIs were added.

Codex added 17 focused Jest tests. Verification run: typecheck passed; lint passed with two existing warnings in the generated modernization hook; all 76 tests passed; Expo Doctor passed 20/20; Android export passed; full-project formatting passed after normalizing seven T05 files to LF; and `git diff --check` passed. The Prettier issue was line endings (`core.autocrlf=true` had produced CRLF working files while the index and Prettier output use LF), not code/layout differences. The developer subsequently reported 8/8 essential manual Expo Go acceptance checks passed; Codex did not perform device testing. Extended scenarios remain unverified. Exact details are in [DEVELOPMENT_STATUS.md](./DEVELOPMENT_STATUS.md). No AI-generated error or developer correction is being recorded for T06.

## T07 assistance — 2026-12-12

Codex implemented TheSportsDB v1 club-name search through the existing RTK Query service, response mapping and deduplication, 400 ms debounced input, cache-aware local results from already-fetched league datasets, country/league filtering, stable sorting, and integration with existing favourites and ID-based club navigation. No dependencies, production mock data, credentials, or unrelated features were added. Codex also ran actual public-key HTTP probes; the key is omitted here. Findings and limitations are recorded in [API_VERIFICATION.md](./docs/API_VERIFICATION.md).

Final verification performed by Codex: typecheck passed; lint passed with two existing generated-hook warnings; Jest passed (12 suites, 95 tests); full formatting passed after resolving CRLF/LF-only differences in 11 previously tracked files; Expo Doctor passed 20/20; Android export passed; and `git diff --check` passed. Android export retains the existing Expo Router root-detection notice despite React Navigation being used. The developer subsequently reported all 15 essential Expo Go checks passed (search 5/5, filters/sorting 5/5, integration/regression 5/5; zero failures and zero unverified essential checks). Codex did not perform device testing. No genuine T07 AI implementation error or developer correction has been reported.

## T08 assistance — 2026-12-12

Codex implemented TheSportsDB league response models/mappers and RTK Query endpoints, curated league navigation from Home, bounded league search, ID-based League Details sections, available-club/favourite reuse, provider-season selection, and partial standings display. A selector reads already-cached league metadata for Home/Search without issuing five details requests. Actual HTTP probes verified the five configured IDs, metadata, season responses, team query behavior and five-row standings results; exact evidence is in [API_VERIFICATION.md](./docs/API_VERIFICATION.md). No credentials, paid services, new dependencies or fake production data were added.

Codex added 16 tests covering mapping/validation, duplicate and partial data handling, league search, cached metadata behavior, RTK Query cache reuse and season-specific parameters. Verification: typecheck passed; lint passed with two existing generated-hook warnings; Jest passed (15 suites, 111 tests); full formatting passed after inspecting and correcting flagged Prettier/line-ending issues; Expo Doctor passed 20/20; Android export passed; and `git diff --check` passed. The export retains the existing Expo Router root-detection notice even though the app uses React Navigation. A first lint run caught a synchronous state update in an effect and duplicate imports; Codex corrected these before final checks. This was an AI self-correction, not a developer-reported correction. The developer subsequently reported all 20 essential Expo Go checks passed (Home 4/4, league search 4/4, League Details 4/4, clubs/standings 6/6, integration/regression 2/2; zero failures and zero outstanding essential checks). Codex did not perform physical-device testing. API coverage and rate-limit limitations remain documented in [API_VERIFICATION.md](./docs/API_VERIFICATION.md).

## T09 assistance — 2026-12-12

Codex made actual HTTP probes to the configured TheSportsDB public v1 API without printing the key or player names. Squad requests for club IDs `133604` and `133727` each returned 10 records; one response included a record explicitly marked `Coaching`. Exact, partial and lowercase search probes returned one record each, a no-match search returned JSON `player: null`, and two ID lookups returned one detail each. Sanitized observations and the previously documented free-tier cap/shared rate-limit uncertainty are recorded in [API_VERIFICATION.md](./docs/API_VERIFICATION.md).

Codex implemented RTK Query endpoints through the existing base query, allowlisted/malformed-safe player response mappers, birthday-aware age calculation, Club Details squad display, debounced Players search supplemented only from already-cached squad queries, ID-only Player Details navigation, and player-kind favourites within the existing per-user persistence format. The existing club favourites and club/league search paths were retained. No dependency, paid API, mock production response, private credential, master-blueprint change or T10 feature was added.

Codex added focused mapper, age, cache-merge, favourite filtering, same-ID collision and mixed/legacy persistence tests. Final technical verification: TypeScript passed; lint exited 0 with two existing warnings in the generated modernization hook; Jest passed (17 suites, 125 tests); full formatting passed; Expo Doctor passed 20/20; Android export passed; and `git diff --check` passed. The first Prettier check flagged 27 source/test files; the tracked-file EOL check showed LF in both index and working tree, so this was formatting—not LF/CRLF—differences. The flagged files were formatted, and the full-project check passed. Review of `git diff --name-only` found no unrelated functional changes outside T09; tracked source/test diffs outside this task were absent. Android export retains the existing Expo Router root-detection notice despite React Navigation. See [DEVELOPMENT_STATUS.md](./DEVELOPMENT_STATUS.md) for all results. The developer subsequently reported 25/25 essential Expo Go checks passed (squads 4/4, player details 5/5, player search 6/6, player favourites 8/8, integration/regression 2/2), with zero failures and zero outstanding essential checks. Codex did not perform physical-device testing; no additional manual scenarios are claimed. Further review of provider staff-role classification is recorded as a T12/T13 follow-up. No genuine T09 implementation error or developer correction is claimed.

## T10 assistance — 2026-12-12

Codex issued live HTTP requests to the configured public TheSportsDB API for club upcoming/recent events, league upcoming/results, and event details using an event ID returned by the actual response. All five requests returned HTTP 200 with one sampled event each. Upcoming score fields were null; a sampled past-league event had string-valued scores (including zero) and explicit status `1H`. The API key and credential-bearing URLs were not exposed. Verified fields, response envelopes, documented free-tier event cap, timestamp/timezone caveat, and rate-limit limitations are recorded in [API_VERIFICATION.md](./docs/API_VERIFICATION.md).

Codex implemented typed, malformed-safe match mappers, stable ID deduplication and sorting, explicit-status/score handling, RTK Query endpoints through the existing service, a league/mode-filtered Matches tab, Home match previews, deferred Club/League Details event sections, and ID-only Match Details navigation. Automated tests use synthetic records only inside test files. No production mock data, dependency change, credential exposure, or master-blueprint edit was introduced. An early typecheck identified JSX list and selected-league state inference mismatches, and lint identified an effect-based route-param sync; Codex corrected these before final verification. Final technical verification: typecheck passed; lint exited 0 with two existing generated-hook warnings; Jest passed (19 suites, 135 tests); full formatting passed; Expo Doctor passed 20/20; Android export passed; and `git diff --check` passed. The Android export retains the existing Expo Router root-detection and Node color-environment notices. The developer subsequently reported **30/30 essential manual Expo Go checks passed**, with zero reported failures and zero outstanding essential checks (Matches tab 8/8, Match Details 7/7, Home integration 5/5, Club/League Details 5/5, error handling/regression 5/5). Codex did not perform physical-device testing, and scenarios outside that essential checklist are not claimed as manually verified. A read-only status mapping review confirmed explicit `1H` becomes `in_progress` and MatchCard suppresses numeric scores unless status is `finished` and both scores exist; this does not imply real-time score tracking and required no T13 follow-up.

## T11 assistance — 2026-12-12

Codex expanded Settings into Profile, Account, Application and Session sections, added reusable settings rows/sections/profile header, and implemented About content for app identity, configured version, features, academic context, provider attribution, limitations and local privacy/storage. The profile reuses authenticated Redux state without issuing a new request. Provider URLs use the existing HTTP(S) validator and `Linking`; version uses SDK-supported `Constants.expoConfig.version` (Expo 58 docs) without introducing a second version literal or dependency. Logout confirmation reuses the existing logout thunk and navigation boundary; no auth or favourites persistence architecture was rewritten. Four focused tests cover profile display name, initials and missing-field fallbacks.

Final checks: TypeScript passed; lint exited 0 with two pre-existing generated-hook warnings; Jest passed (20 suites, 139 tests); full formatting passed; Android export passed (1,121 modules); `git diff --check` passed. The requested final `npx.cmd expo-doctor` retry passed 20/20 after an earlier network-interrupted attempt to reach `exp.host`; no dependency or app configuration changes were made to address connectivity. The full-project formatting check initially flagged 19 files; the T10 files passed with CRLF line-ending mode and the T11 files were directly formatted. `.prettierrc.json` uses `endOfLine: auto` to accommodate Windows CRLF worktree conversion and LF files without formatting unrelated source. The developer reports 23/23 essential manual Expo Go checks passed (Settings/profile 5/5, About 8/8, authentication/logout 5/5, regression 5/5), zero failures, and zero outstanding essential checks. These are developer-reported device results; Codex did not perform physical-device testing, and scenarios outside the essential checklist are not claimed as manually verified.
