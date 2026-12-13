# Development Status

This tracker follows [docs/SoccerScore_Development_Blueprint.md](docs/SoccerScore_Development_Blueprint.md). Status values use the blueprint's vocabulary: **Pending**, **In Progress**, **Pass**, **Blocked**. Only setup checks confirmed by the project context or actually run are marked Pass. Features and API capabilities remain pending until implemented and verified.

## Confirmed setup checks

| Task ID | Task name | Priority | Status | Verification results | Dependencies | Outstanding blockers |
|---|---|---:|---|---|---|---|
| S01 | Expo project initialized and Android bundle previously confirmed (reported project context) | P0 | Pass (reported) | User-provided context says Expo project initialized and successfully bundled on Android using Expo Go; no fresh bundle run in this documentation task. | — | No recorded command/output evidence in this tracker yet. |
| S02 | Core folder structure setup | P0 | Pass | Required directories created with `.gitkeep` placeholders where empty. | S01 | None. |
| S03 | TypeScript setup verification | P0 | Pass | `npx.cmd tsc --noEmit` exited 0 during folder setup. | S01, S02 | Not rerun in this T01 turn; no TypeScript source or project configuration changed. |
| S04 | Expo Doctor setup verification | P0 | Pass | `npx.cmd expo-doctor`: 20/20 checks passed during folder setup. | S01, S02 | Not rerun in this T01 turn; no TypeScript source or project configuration changed. |
| S05 | Documentation/environment template setup | P0 | Pass | Root documentation and `.env.example` created; `.gitignore` ignores `.env` variants but allows `.env.example`; `npx.cmd tsc --noEmit` passed and `npx.cmd expo-doctor` passed 20/20 during the documentation setup. | S01, S02 | None. |

## Blueprint tasks

| Task ID | Task name | Priority | Status | Verification results | Dependencies | Outstanding blockers |
|---|---|---:|---|---|---|---|
| T01 | API feasibility lock and strategy finalization | P0 | Pass | Actual HTTP requests and official docs reviewed; detailed sanitized evidence in [docs/API_VERIFICATION.md](docs/API_VERIFICATION.md). DummyJSON login/me/refresh returned 200; simulated registration returned 201 but created account could not log in (400). Five TheSportsDB league requests each returned 10 clubs; 50 total unique IDs, zero pairwise overlap; `page=2` repeated the same league's first 10 IDs. | — | Lecturer/rubric approval of the documented client-side progressive league loading remains outstanding. No provider-side pagination. Free standings, squad and fixture limits remain. |
| T02 | Application Foundation | P0 | Pass | Configured Redux store and typed hooks, empty RTK Query API scaffolds, React Navigation stacks/tabs and ID-only detail routes, theme tokens, shared UI states, provider root, environment config, ESLint/Prettier/Jest setup and package scripts. `npx.cmd tsc --noEmit`, `npx.cmd expo-doctor`, `npm.cmd run lint`, `npm.cmd run format:check`, `git diff --check`, and `npx.cmd expo export --platform android` passed. Manual Expo Go test (reported by developer): all five tabs, navigation buttons, detail routes, back navigation, authentication placeholders and icons work correctly. Authentication and football data fetching were not tested. | T01 | `npm.cmd audit --json` reports 22 moderate advisories (0 high/critical); no dependency changes were made. Expo CLI printed an Expo Router root-detection message despite `index.ts` remaining the package entry point and `expo-router` not being installed; generated bundle used `index.ts`. |
| T03 | Authentication | P0 | Pass | Implemented DummyJSON login, profile, refresh and simulated registration RTK Query operations; allowlisted profile mapping; React Hook Form/Zod login and registration; auth state and typed selectors; SecureStore token storage, restore and serialized refresh; conditional protected navigation; Home greeting; Settings profile/logout; focused unit tests. Automated verification: typecheck passed; 5 Jest suites / 13 tests passed; Expo Doctor 20/20; Android bundle export passed; format check passed; diff check passed. Lint exited 0 with two warnings in the pre-existing generated `.github/modernize/.runtime/agent-hooks/guardModernizeDelegation.mjs`. Developer-reported manual Expo Go verification: 22/22 checks passed—login and validation 7/7; session management and protected navigation 5/5; simulated registration and validation 7/7; network and expired-session handling 3/3. Reported checks included valid/invalid login, personalized Home greeting, Settings profile, session restoration, logout confirmation, back-navigation protection, registration messaging and network recovery. | T02 | No T03 acceptance blockers reported. Token renewal specifically was not confirmed. Existing npm advisories and Expo Router root-detection observation remain unresolved. |
| T04 | Home and club details | P0 | Pass | Implementation and live HTTP verification complete; 26/26 developer-reported Expo Go checks passed. Approved Expo 58.1.3 patch installed. Final typecheck, lint, 40 tests, full formatting, Expo Doctor 20/20, Android export and diff check passed. | T03 | No outstanding T04 acceptance blockers. Existing API limitations, lecturer pagination-approval uncertainty and non-blocking warnings remain documented. |
| T05 | Assigned twist: infinite scroll | P0 | Pass | Implemented progressive league fetching, filtering, refresh, retry, deduplication and concurrency/stale-response protection. Typecheck, ESLint (two existing warnings), 59 tests, full formatting, Expo Doctor 20/20, Android export and diff check passed. Developer-reported manual Expo Go verification: 35/35 passed; category breakdown below. | T04 | No remaining implementation/verification blockers. Lecturer/rubric interpretation remains unapproved; this is not native server-side pagination or complete league coverage. |
| T06 | Favourites | P0 | Pass | Core acceptance criteria passed; 8/8 essential developer-reported Expo Go checks passed. Retained automated results: TypeScript PASS, ESLint PASS with two existing warnings, Jest 76/76, full-project formatting PASS, Expo Doctor 20/20, Android export PASS and diff check PASS. | T03, T04 | Extended manual scenarios listed in the T06 record remain unverified; they do not negate the completed core acceptance criteria. |
| T07 | Search and filters | P1 | Pass | Implemented verified club name search, debounce, cache-aware local fallback, filters, sorting, favourites and ID-based details navigation. Technical verification: typecheck PASS; lint PASS with two existing warnings; Jest 12 suites / 95 tests PASS; full formatting PASS; Expo Doctor 20/20 PASS; Android export PASS; `git diff --check` PASS. Developer-reported manual acceptance: 15/15 essential checks passed, zero failures, zero unverified essential checks. | T04, T05 | No outstanding essential T07 verification. Provider coverage/rate-limit uncertainty remains; see below. |
| T08 | League discovery and details | P1 | Pass | Implemented curated league browsing/search, ID-based details, participating clubs, provider-backed seasons and standings. Technical checks: TypeScript PASS, ESLint PASS with two existing warnings, Jest 111/111, formatting PASS, Expo Doctor 20/20, Android export PASS, diff check PASS. Developer-reported manual acceptance: 20/20 essential checks passed, zero reported failures and zero outstanding essential checks. | T01, T04 | No outstanding essential verification. Free directory, club, season and standings coverage remain limited as documented below. |
| T09 | Player details and squads | P1 | Pass | Implemented verified player/squad RTK Query endpoints, normalized models, squad section, player search/detail, player favourites and All/Clubs/Players filtering. Live probes are recorded in [docs/API_VERIFICATION.md](docs/API_VERIFICATION.md). Automated verification: TypeScript PASS; ESLint PASS with two existing warnings; Jest 17 suites / 125 tests PASS; full formatting PASS; Expo Doctor 20/20 PASS; Android export PASS; `git diff --check` PASS. Developer-reported manual acceptance: 25/25 essential checks passed, zero reported failures and zero outstanding essential checks. Codex did not perform physical-device testing. | T01, T06, T07 | No outstanding essential T09 verification. Free squad/search coverage and other provider limitations remain documented; role classification has a non-blocking T12/T13 follow-up below. |
| T10 | Matches and results | P1 | Pass | Implemented event models/mappers, RTK Query endpoints, Matches tab, Home previews, club/league event sections and ID-only match details. Technical verification passed; developer-reported manual acceptance: 30/30 essential checks passed, zero failures, zero outstanding essential checks. | T01, T04, T08 | Essential T10 acceptance is complete. Complete schedule/result coverage, timezone semantics and shared rate-limit uncertainty remain documented provider limitations. |
| T11 | Settings and About | P1 | Pass | Reworked Settings profile/account/application/session sections; implemented About information, configured Expo version, safe provider links, data/limitations and privacy disclosures; reused existing logout flow. Technical verification passed except the first network-interrupted Expo Doctor run, which passed 20/20 on the requested retry. Developer-reported manual acceptance: 23/23 essential checks passed, zero failures, zero outstanding essential checks. | T03 | No outstanding essential T11 acceptance checks. Existing provider/tooling limitations remain documented. |
| T12 | UI and resilience | P0 usability; P2 polish | Pass | Applied the emerald/slate design system, original in-app SoccerScore branding, reusable feedback/card/badge improvements, accessibility refinements and responsive layouts. Technical verification: TypeScript PASS; ESLint PASS with two existing warnings; Jest 139/139 across 20 suites; Prettier PASS; Expo Doctor 20/20; Android export PASS (1,124 modules); diff check PASS. Developer-reported manual Expo Go verification: 45/45 essential checks passed, zero failures, zero outstanding essential checks. | T04; cross-feature | T12 acceptance remains complete. T13 closed the squad-role and assignment-audit follow-ups. Original launcher/adaptive icon artwork is optional branding polish and has moved to T14. Existing provider/tooling limitations remain documented. |
| T13 | Final testing, quality assurance and assignment compliance | P0 | Pass | Supplied [IN3210 Assignment 2 specification and rubric](docs/IN3210_Assignment_2_React_Native.pdf) audited requirement by requirement and recorded in [docs/FINAL_QA_REPORT.md](docs/FINAL_QA_REPORT.md). Developer-reported Expo Go regression: 38/38 PASS; 0 failed, unavailable, or unverified. Automated results: 144/144 tests across 20 suites; TypeScript PASS; Prettier PASS; Expo Doctor 20/20; Android export PASS; `git diff --check` PASS; ESLint PASS with zero errors and two existing tooling warnings. DummyJSON simulated registration is assignment-compliant. | T01-T12 | T13 is closed. Progressive league-based fetching remains explicitly non-native pagination and lecturer acceptance is unconfirmed. TheSportsDB coverage and shared rate-limit/timezone limitations remain. Submission materials transfer to T14. |
| T14 | Submission and demonstration package | P0 | Pending | Official requirements and rubric are audited. README setup/architecture and AI usage documentation exist; required screenshots/video and final submission checks remain. | T01-T13 | Capture required Login, Home, Details, Favourites and twist screenshots; add at least three distinct reasoned key development decisions; complete final README and AI_USAGE.md reviews; create a narrated demonstration video of no more than three minutes; verify the public GitHub repository/link and publish authorized final changes; complete final submission compliance checklist. Original launcher/adaptive icon artwork is optional branding polish, not an explicit rubric requirement. |

## API verification notes

T01 verification and the proposed API strategy are recorded in [docs/API_VERIFICATION.md](docs/API_VERIFICATION.md). Five actual TheSportsDB v1 league requests returned 10 records each; their 50 `idTeam` values were unique across all pairwise comparisons. Progressive fetching between those league datasets is implemented in T05 with developer-reported manual verification completed; it is not native server-side pagination. TheSportsDB free-tier limits prevent complete league clubs, squads, standings and schedules; `page=2` did not paginate. Lecturer/rubric approval remains outstanding. API-Football and football-data.org were documentation-reviewed only, not live-tested. DummyJSON profile mapping must allowlist only necessary fields and exclude raw passwords and sensitive unnecessary fields.

## Verification log

| Date | Command/check | Result |
|---|---|---|
| 2026-12-11 | `npx.cmd tsc --noEmit` (folder structure setup) | Pass (exit 0). |
| 2026-12-11 | `npx.cmd expo-doctor` (folder structure setup) | Pass (20/20 checks). |
| 2026-12-11 | API feasibility T01 | Pass: actual DummyJSON flows; five TheSportsDB league requests yielded 50 unique club IDs with no pairwise overlap; page query ignored; official free-tier limits reviewed. See [docs/API_VERIFICATION.md](docs/API_VERIFICATION.md). |
| 2026-12-11 | T02: `npx.cmd tsc --noEmit` | Pass; exit 0. |
| 2026-12-11 | T02: `npx.cmd expo-doctor` | Pass; 20/20 checks. |
| 2026-12-11 | T02: `npm.cmd run lint` | Pass; exit 0, no remaining warnings. |
| 2026-12-11 | T02: `npm.cmd run format:check` | Pass; all configured files formatted. |
| 2026-12-11 | T02: `git diff --check` | Pass; no whitespace errors (Git emitted only line-ending normalization notices). |
| 2026-12-11 | T02: `npx.cmd expo export --platform android` | Pass; Metro bundled `index.ts` for Android (966 modules) and exported successfully. This confirms bundle compilation, not a physical-device launch. |
| 2026-12-11 | T02: Manual Expo Go Android navigation smoke test (developer-reported) | Pass; all five bottom tabs, navigation buttons, ID-based detail routes, back navigation, authentication placeholders, and icons worked correctly. No authentication or football data-fetching behavior was tested. |
| 2026-12-11 | T02: Expo Router detection output during Android export | Informational output said it was using `src/app` as Expo Router root. `npm.cmd ls expo-router` returned empty; `package.json` still sets `main` to `index.ts`, and the Android bundle compiled from `index.ts`. The root-detection message remains an unresolved tooling observation; the reported Expo Go navigation test passed. |
| 2026-12-11 | T02: `npm.cmd audit --json` | Exit 1; 22 moderate advisories, 0 high, 0 critical. Findings include transitive `minimatch` advisories (GHSA-g3hv-75wg-m249 and GHSA-c859-jr93-m5j4) and Jest dependency-chain advisories; audit suggests version changes that conflict with the installed Expo/Jest versions. No dependencies were changed and no forced fix was attempted. |
| 2026-12-11 | T03: `npm.cmd run typecheck` | Pass; exit 0. |
| 2026-12-11 | T03: `npm.cmd test -- --runInBand` | Pass; 5 suites, 13 tests passed. Tests cover login/registration validation, password mismatch, auth state transitions, profile allowlisting, secure token storage and one-time request handles. |
| 2026-12-11 | T03: `npm.cmd run lint` | Exit 0; no warnings in T03 source. Two existing warnings remain in `.github/modernize/.runtime/agent-hooks/guardModernizeDelegation.mjs` (`crypto` and `serializedToolInput` unused). |
| 2026-12-11 | T03: `npm.cmd run format:check` | Pass; all configured source, test and config files formatted. |
| 2026-12-11 | T03: `npx.cmd expo-doctor` | Pass; 20/20 checks. |
| 2026-12-11 | T03: `npx.cmd expo export --platform android` | Pass; Metro bundled `index.ts` for Android (1,079 modules) and exported successfully. This does not verify a live authentication flow or physical-device launch. Expo Router root-detection output and Node color environment notices also appeared. |
| 2026-12-11 | T03: `git diff --check` | Pass; no whitespace errors (Git emitted line-ending normalization notices). |
| 2026-12-11 | T03: Manual Expo Go authentication verification (developer-reported) | Pass; 22/22 checks: login and validation 7/7; session management and protected navigation 5/5; simulated registration and validation 7/7; network error handling and expired-session handling 3/3. Developer reports valid/invalid login, personalized Home greeting, Settings profile, session restoration, logout confirmation, back-navigation protection, registration messaging and network recovery succeeded. Token renewal was not specifically confirmed. |

## Blockers and open decisions

- T04 is Pass following the explicitly approved Expo 58.1.3 patch and successful final checks. The 26/26 manual Expo Go results are developer-reported; Codex did not repeat device testing after the patch.

- TheSportsDB free tier cannot provide native infinite-scroll pagination or complete club/squad/standings/schedule datasets. Proposed progressive league loading must be approved by the lecturer/rubric owner; otherwise obtain approval for a paginated provider and key-protection/scope strategy.
- Follow the supplied official assignment specification and rubric in [docs/IN3210_Assignment_2_React_Native.pdf](docs/IN3210_Assignment_2_React_Native.pdf) for final submission artifacts and cutoff.
- Final visual design remains open.
- T02 foundation and manual Expo Go navigation smoke testing are complete (developer-reported). T03 implementation, automated checks and developer-reported manual Expo Go authentication verification are complete. Token renewal was not specifically confirmed. T04 football discovery/details code and developer-reported live API/device acceptance are complete; the approved Expo patch resolved the Expo Doctor gate. T05 progressive discovery implementation and developer-reported manual verification are complete. T06 and T07 implementation, technical verification and essential developer-reported manual acceptance are complete. T08 remains in progress pending developer-reported device acceptance.
- Existing npm audit findings remain unresolved pending developer review of SDK-compatible dependency remediation. No forced fix was run.
- No application feature behavior, API endpoint, authentication flow, infinite scroll, or favourites implementation is claimed by T02.

## T04 implementation and verification — 2026-12-12

**Historical initial implementation record (superseded by final verification below).** Branch: `feature/home-club-discovery`. No live T04 HTTP calls or manual device checks were performed. T01 evidence remains the endpoint-contract reference, not proof that the new UI works on a device.

### Changed files

- Modified [sportsApi](src/services/sportsApi.ts), [HomeScreen](src/features/home/screens/HomeScreen.tsx), and [ClubDetailsScreen](src/features/clubs/screens/ClubDetailsScreen.tsx).
- Created [football domain models](src/types/football.ts), [club response validators/mappers](src/services/clubMappers.ts), [website URL validator](src/utils/websiteUrl.ts), [league query configuration](src/features/clubs/leagues.ts), [ClubBadge](src/features/clubs/components/ClubBadge.tsx), [ClubCard](src/features/clubs/components/ClubCard.tsx), [DiscoveryHeader](src/features/home/components/DiscoveryHeader.tsx), and [club mapping/URL tests](__tests__/clubs/clubMappers.test.ts).
- Updated this tracker and [AI_USAGE.md](AI_USAGE.md). Authentication implementation, navigation architecture, dependencies, lockfile, theme and master blueprint were preserved.

### Data/API decisions

- Uses verified v1 `search_all_teams.php?l=<verified league slug>` and `lookupteam.php?id=<club ID>` beneath the existing environment-configured base and public key. No key value is embedded in source or reported here. Missing configuration gives an explicit unavailable error without sending a request. Only `.env.example` was present; no sports key was present in the shell environment.
- Premier League is selected initially. League buttons select the five T01-verified queries; these are query configuration, not mocked league API responses. No league-details, matches, search, favourites, or infinite-scroll implementation was added.
- Separate validated provider and normalized domain types. Require a nonempty club name and numeric-string club ID; skip invalid records and non-football records, keep the first valid duplicate ID. Missing/null/malformed optional fields become null; missing/bad envelopes and nonempty entirely unusable arrays are errors, not fabricated empty successes.
- Map verified `strBadge`, `strLeague`/`idLeague`, `strCountry`, `strDescriptionEN`, `strStadium`, `strLocation`, `intFormedYear`, and `strWebsite`. `strLocation` is labeled Location; it is not asserted to be a stadium-specific address. History is the provider's English description, not generated prose. No venue/squad/schedule data is inferred.
- Websites must validate as HTTP(S) with a domain and no embedded credentials. Bare domains are normalized to HTTPS; unsupported schemes are rejected. Opening failures are handled visibly. Missing or failed badge images show a neutral shield.
- Featured clubs are the first two fetched clubs after name/ID sorting, not a popularity ranking. The main list uses stable club-ID keys and a header component; no vertical list is nested in a vertical ScrollView. League switches use current-query data to avoid showing stale clubs from another league. Club details requests run independently by ID.
- RTK Query retains unused results for five minutes, keyed by league/club ID. No polling or eager multi-league prefetching. HTTP 429 observes `Retry-After` or a 60-second fallback cooldown; retries during cooldown do not issue another request. This reduces repeated requests but is not a guarantee against the provider's shared-key quota. Raw provider error bodies/request metadata are not returned to the UI.
- Free coverage remains capped at 10 clubs per league and 30 requests/minute per T01 documentation. The UI discloses incomplete coverage. T05 progressive loading/lecturer approval and incomplete squads, standings and fixtures remain separate outstanding limitations.

### Actual command results

| Command/check | Result |
|---|---|
| `npm.cmd run typecheck` | Pass after correcting new test imports and the FlatList empty-component type. |
| `npm.cmd run lint` | Exit 0; two existing unused-variable warnings (`crypto`, `serializedToolInput`) in `.github/modernize/.runtime/agent-hooks/guardModernizeDelegation.mjs`; no T04 warnings. |
| `npm.cmd test -- --runInBand` | Pass: 6 suites, 40 tests (13 auth + 27 club/URL tests). An initial missing-field test exposed an overly strict optional-field schema; Codex corrected it and reran successfully. These are mocked unit fixtures, not live provider/device verification. |
| `npm.cmd run format:check` | Exit 1; flags 23 unchanged files in existing app/auth/settings/navigation/theme code, auth tests and Jest config. Left unchanged to avoid unrelated formatting. |
| Targeted `npx.cmd prettier --check` over all T04 source/test files | Pass; all matched files formatted. |
| `npx.cmd expo-doctor` | Exit 1; 19/20 checks passed. Expo patch mismatch: expected ~58.1.3, installed 58.1.2. No install, upgrade or ignore rule applied. |
| `npx.cmd expo export --platform android` | Pass; bundled `index.ts` (1,086 modules), exported successfully. Existing Expo Router root-detection message and Node color-environment notices remain; no router introduced. |
| `git diff --check` | Pass; line-ending normalization notices only. |

Existing npm security advisories remain recorded above and were not remediated or re-audited in T04. Export success is bundle compilation evidence only.

### Original manual Expo Go checklist (developer now reports completion)

1. Configure an ignored local environment file from [.env.example](.env.example) using only the provider-approved public free key; do not use a private/paid credential. Restart Metro with `npx.cmd expo start --clear` and open the Android app in Expo Go.
2. Log in; confirm the personalized greeting, branding and Premier League clubs load from the live API. Check displayed names, badges and IDs against the real responses. Confirm the partial-coverage notice.
3. Select each of the five leagues; verify correct result sets, no previous-league data while loading, and cached revisits. Featured clubs must match two real records in the selected dataset.
4. Open clubs from both featured cards and the discovery list. Confirm independent ID-based details, correct club identity, provider description, stadium/location/year, available website links and working back navigation.
5. Check genuine missing fields/images when available. Unit tests cover missing/malformed responses; do not invent production data to force these cases or claim device coverage without observing them.
6. With an uncached league/detail request, disable connectivity, verify error/retry, then reconnect and retry. Cached data may remain visible; switching to an uncached query is necessary to exercise a network failure. Do not deliberately flood the provider to trigger quota limits; 429/device behavior remains unverified unless observed safely.
7. Check scrolling, narrow-screen layouts, large text, readable contrast, touch targets and screen-reader labels. Confirm no infinite-scroll, fake favourite, squad or match actions are shown.
8. Regression-check authentication session restoration, logout and protected back navigation. The 13 auth unit tests remain passing, but T03 device checks were not repeated in this task.

**Next step:** developer review, public API configuration, live API/device evidence and decisions on the pre-existing formatting/Expo patch observations. Do not mark T04 Pass or start T05 automatically.

## T04 final verification — 2026-12-12

**Historical pre-patch verification — superseded by the approved patch results below.** Functional acceptance is satisfied by the developer-reported manual results and fresh HTTP evidence; not all requested technical gates pass.

### Developer-reported manual Expo Go results

The developer—not Codex—performed all 26 checks using TheSportsDB public test key 123:

| Category | Result |
|---|---|
| Home screen | 6/6 passed |
| League selection | 6/6 passed |
| Club Details | 8/8 passed |
| Error handling and authentication regression | 6/6 passed |

Reported verified behavior: successful login, personalized greeting, real football data, badges, featured clubs, all five league selections, vertical scrolling, correct ID-based details, club history, stadium information, website links, back navigation, offline errors, retry/recovery, missing-information/image fallbacks, bottom tabs, logout and session restoration. Token renewal is not specifically claimed.

### Final technical checks performed by Codex

| Check | Actual result |
|---|---|
| `npm.cmd run typecheck` | Passed |
| `npm.cmd run lint` | Passed; two existing generated-hook warnings |
| `npm.cmd test -- --runInBand` | 6 suites, 40 tests passed, including 13 authentication tests |
| `npm.cmd run format:check` | Passed after `npm.cmd run format`; formatting-only edits applied across the configured project files |
| `npx.cmd expo-doctor` | FAILED: 19/20; expected Expo ~58.1.3, installed 58.1.2 |
| `npx.cmd expo export --platform android` | Passed; index.ts, 1,086 modules; existing Router detection and color notices retained |
| `git diff --check` | Passed; line-ending notices only |
| Environment protection | `git check-ignore -v .env` matches .gitignore line 34; `git ls-files -- .env` returns nothing (untracked) |
| Live API re-verification | Five lists: HTTP 200, 10 clubs/10 unique IDs per response. Detail ID 133604: HTTP 200, one matching record. See docs/API_VERIFICATION.md. |

Public key 123 documentation is now explicit in [.env.example](.env.example) and [API_VERIFICATION.md](docs/API_VERIFICATION.md). This is a published test key, not a private credential. No private values were printed. The local environment loaded during export was not modified.

Preserved observations: incomplete free-tier datasets, 30 requests/minute documentation, non-native pagination and lecturer-approval uncertainty, existing npm advisories, two ESLint warnings and Expo Router root-detection output. No rate-limit exhaustion or new token-renewal verification is claimed. No dependency changes, new features, master-blueprint changes, commits, pushes or T05 work were performed.

Follow-up: explicit approval was received and the patch verification below resolves this gate. Earlier pending-device and formatting statements in the initial record are historical, not current blockers.
## Approved Expo patch and T04 completion — 2026-12-12

**T04: Pass.** Ran the exact authorized command `npx.cmd expo install expo@~58.1.3` successfully. Installed Expo 58.1.3; package.json and package-lock.json specify ~58.1.3. Expo is the only changed direct dependency range. npm refreshed 10 transitive packages in the Expo/tooling dependency tree (Metro configuration/file map, router server, CLI, Babel preset/plugins, modules core, nested file system, PostCSS). No unrelated direct dependency upgrades, application-logic changes or forced audit fixes were made.

| Requested verification | Actual result |
|---|---|
| `npm.cmd run typecheck` | Pass |
| `npm.cmd run lint` | Pass; two existing generated-hook unused-variable warnings |
| `npm.cmd test -- --runInBand` | Pass; 6 suites, 40 tests |
| `npm.cmd run format:check` | Pass; all configured files |
| `npx.cmd expo-doctor` | Pass; 20/20 checks |
| `npx.cmd expo export --platform android` | Pass; index.ts, 1,087 modules |
| `git diff --check` | Pass; line-ending notices only |

The 26/26 developer-reported Expo Go checks above remain the manual acceptance evidence (Home 6/6, league selection 6/6, details 8/8, error handling/auth regression 6/6). They were performed before this patch; Codex did not perform or repeat device testing. Fresh automated checks and Android export provide post-patch verification.

`.env` remains ignored and untracked; no environment file was changed. Public test-key documentation and prior real HTTP endpoint/response-size evidence remain valid records. API coverage limitations and lecturer approval uncertainty remain documented; no native pagination claim is made.

Non-blocking observations retained: 22 moderate npm advisories reported during install, existing Expo Router detection output, Node color notices, and two ESLint warnings. npm also warned that the @parcel/watcher install script lacks allowScripts approval; no additional script approval was granted. Installation and all required checks nevertheless completed successfully.

This follow-up modified package.json, package-lock.json and this status record. No master-blueprint change, commit, push, new feature or T05 work occurred. Await developer instructions.
## T05 — Progressive club discovery — 2026-12-12

**Status: Pass.** Branch `feature/infinite-scroll`. T05 device acceptance is confirmed by the developer-reported 35/35 manual checks below; Codex did not perform those device tests. Baseline: 40 existing tests and T04 manual checks 26/26 retained; developer additionally reports post-upgrade smoke tests 6/6 (not performed by Codex).

### Changed files

- Created [progressiveDiscovery.ts](src/features/clubs/progressiveDiscovery.ts), [requestLeague.ts](src/features/clubs/requestLeague.ts), [useClubDiscovery.ts](src/features/clubs/useClubDiscovery.ts) and [DiscoveryFooter.tsx](src/components/DiscoveryFooter.tsx).
- Created [controller tests](__tests__/clubs/progressiveDiscovery.test.ts) and [RTK Query adapter tests](__tests__/clubs/requestLeague.test.ts).
- Modified [HomeScreen.tsx](src/features/home/screens/HomeScreen.tsx), [DiscoveryHeader.tsx](src/features/home/components/DiscoveryHeader.tsx), this tracker and [AI_USAGE.md](AI_USAGE.md).
- No dependencies, authentication logic, club detail behavior, API endpoints, theme, navigation or master blueprint changed. Ten unrelated files had checkout CRLF line endings normalized for Prettier; `git diff --exit-code` over those files returned 0, confirming no tracked content changes.

### Architecture and behavior

- All Leagues is the default: request Premier League only, then La Liga, Bundesliga, Serie A and Ligue 1, one request at a time as the user scrolls. The existing RTK Query endpoint receives only the verified league query, never a page/cursor parameter. No upfront fetch of all leagues or artificial delays.
- A typed, screen-local controller is observed through `useSyncExternalStore`. It tracks selection, accumulated club references, loaded league query identifiers, next index, initial/more/refresh phase, failed league/error, last-added count and exhaustion. It holds an ordered projection of immutable RTK Query result objects, not copied objects or another persisted Redux remote-data slice. RTK Query retains responsibility for server cache, mapping, transport, deduped requests and existing 429 cooldown.
- Each successful response advances the league index once; failures never advance it. Club IDs are deduplicated in first-seen order; earlier objects remain stable. Empty/overlapping responses advance once without automatic follow-up requests, while malformed envelopes/records continue through the T04 mapper and error handling.
- FlatList uses `onEndReachedThreshold={0.4}` and stable club-ID keys. Loading is permitted after a deliberate forward scroll of at least the existing small-spacing threshold, at most once per gesture. A synchronous phase guard blocks repeated events before React renders. No chained layout-triggered requests. A Load next league button is an explicit accessible fallback for short/empty lists. Appending does not remount the list. Featured cards are the first two loaded real records, so appending does not reorder or replace existing featured content.
- Footer shows loaded count, loading-more indicator, inline retry error, no-additional-results message or end of available coverage. Existing clubs remain visible after later-request failure. Retry targets the same failed league; no automatic retry loop.
- Refresh aborts the previous owned request, increments a generation, clears accumulated progress/errors, resets to the first league of the active selection and forces a new request. A failed refresh retry stays forced. The adapter waits for any older same-key RTK request to settle before starting the forced request, preventing accidental reuse of a pre-refresh pending response. Old generation successes and errors cannot change the new feed even if cancellation is ignored by transport.
- Individual selectors request only their league and never append other leagues. Their refresh forces only that league. Returning to All Leagues deliberately restarts at Premier League, reusing successful RTK Query cache where available; earlier combined progress is not restored. This is consistent and prevents mixing selection generations.
- Unmount cancels owned work and invalidates results. Changing authenticated user identity creates a new controller. Existing logout cache reset/protected navigation remain unchanged.

### Actual verification

| Command/check | Result |
|---|---|
| `npm.cmd run typecheck` | Pass |
| `npm.cmd run lint` | Exit 0; two existing generated-hook unused-variable warnings, no new warnings |
| `npm.cmd test -- --runInBand` | Pass; 8 suites / 59 tests: all 40 existing tests plus 16 controller tests and 3 real RTK Query adapter/cache tests |
| `npm.cmd run format:check` | Pass after normalizing working-tree CRLF/LF differences in 10 otherwise unchanged files; no unrelated tracked content changes |
| `npx.cmd expo-doctor` | Pass; 20/20 |
| `npx.cmd expo export --platform android` | Pass; bundled index.ts (1,091 modules), exported to ignored dist |
| `git diff --check` | Pass; only Git line-ending notices |

Tests cover initial league, ordered append, overlap/deduplication, repeated-end and in-flight protection, initial/later failure, exact-league retry, refresh reset, forced refresh retry, stale success/error protection, individual selection/refresh, restart policy, exhaustion, empty/malformed responses, disposal, real cache reuse and forced requests waiting for older requests. HTTP is mocked only in tests. An initial test teardown timer error was corrected with test-owned fake-timer cleanup; final Jest exited successfully. No fresh T05 live HTTP or device verification is claimed by these tests or export.

Existing non-blocking npm advisories, Expo Router root-detection output, Node color notices and the two ESLint warnings remain documented. No dependency upgrade, audit fix, commit or push was performed. `.env` remains ignored and was not modified.

### Limitations and assignment interpretation

This implements progressive API fetching triggered by scrolling across a finite set of league queries, **not native server-side pagination**. The observed 10-club-per-league cap, previously documented 30 requests/minute free limit and incomplete coverage still apply. Runtime neither assumes ten records per response nor guarantees fifty combined records. Successful cached results can appear without a visible spinner; no delay is added to simulate loading. Lecturer/rubric approval of this interpretation remains outstanding; full assignment compliance is not claimed.

### Manual Expo Go checklist (developer reports completion)

1. Cold-start/reload the app, log in and open Home. Confirm All Leagues is selected, greeting remains correct, only Premier League is requested initially and no other league loads while the screen is untouched. Use network inspection if available; cached responses do not necessarily make fresh HTTP calls.
2. Scroll toward the bottom: confirm La Liga, Bundesliga, Serie A and Ligue 1 load in order, one at a time, without losing existing clubs or scroll position. Check the loading-more footer on an uncached/slow response and accurate unique loaded count. Repeat end gestures quickly and confirm no duplicates or duplicate concurrent requests.
3. After the final successful league, confirm the end message and no more requests on continued scrolling. Do not assume an exact count of fifty if provider data changes.
4. Pull to refresh after several leagues and again after exhaustion. Verify the refresh indicator, reset to Premier League, fresh request and ability to progressively load again without duplicates.
5. Refresh or switch to an individual league while another request is pending. Verify late results/errors do not contaminate the new selection. Select each individual league, scroll to its end and confirm no other leagues append; refresh must request only that league. Returning to All Leagues must restart its sequence consistently.
6. With an uncached next league, disable networking after the initial page. Confirm existing clubs remain visible and the footer shows retry. Reconnect and retry: it must target the failed league and append once. Also check initial-load failure/retry. Cached next leagues may still succeed offline; use a cold cache to test transport failure.
7. For genuine empty/overlapping datasets, confirm no automatic request loop; use the explicit Load next league fallback when the screen cannot scroll. Unit tests cover these cases without injecting mock production data. Do not flood the provider to force 429; quota/device behavior is not claimed unless safely observed.
8. Verify featured cards, ID-only club details, website/back navigation, tabs, narrow-screen/large-text layouts, accessible footer controls, logout, protected navigation and session restoration. Log out during an in-flight request and confirm a subsequent login starts a fresh feed.

**T05 implementation and verification complete.** Lecturer acceptance of the pagination interpretation remains outstanding; T05 Pass does not claim full assignment compliance. Stop here; do not start T06 automatically.
### T05 final manual verification — developer-reported, 2026-12-12

The developer reports all 35 Expo Go checks passed. Codex did not perform these device tests.

| Category | Result |
|---|---|
| Initial loading | 4/4 PASS |
| Infinite scrolling | 10/10 PASS |
| Pull-to-refresh | 5/5 PASS |
| League filtering | 6/6 PASS |
| Error handling and retry | 5/5 PASS |
| Regression testing | 5/5 PASS |
| **Total** | **35/35 PASS** |

Existing automated results are retained, not rerun in this documentation-only update: typecheck PASS; ESLint PASS with two existing warnings; Jest 59/59 PASS; full-project formatting PASS; Expo Doctor 20/20 PASS; Android export PASS; Git diff check PASS.

T05 is marked **Pass** based on completed implementation, recorded automated verification and developer-reported manual acceptance. TheSportsDB limitations remain: progressive fetching across league requests is not native server-side pagination, league coverage is incomplete, the observed club-list cap and documented rate limit still apply, and lecturer approval of the assignment interpretation remains uncertain. No application logic, dependencies or master blueprint changed in this finalization. No commit, push or T06 work was performed.

## T06 — Persistent favourites — 2026-12-12

**Status: Pass.** Core implementation and automated verification are complete. The developer reports all eight essential manual Expo Go acceptance checks passed. This is developer-reported evidence; Codex did not perform device testing. The 41 extended manual scenarios were not reported as completed and are not claimed here.

### Implemented

- Added a typed extensible favourite entity with composite `club:<providerId>` IDs, a compact allowlisted summary (name, image URL, league subtitle and date added), and a future-compatible player discriminator. Only clubs are currently actionable.
- Added a Redux Toolkit favourites slice with account-scoped hydration status, persistence status, deduplicating toggle/removal, account checks, status/count/club selectors, retryable hydration/persistence errors and revision-aware stale-result protection.
- Added versioned AsyncStorage records under `soccerscore:favourites:v1:user:{encodedUserId}`. Persisted data is runtime-validated, deduplicated and projected onto the allowlisted schema. Per-user writes are serialized; superseded queued snapshots are skipped. No API payloads, tokens or passwords are stored.
- Hydration starts for the authenticated account after session initialization/login. Favourite changes are blocked until hydration succeeds. Successful logout clears in-memory state only; it deliberately does not delete the user's saved favourites. Failed logout retains the session/state.
- Added accessible, separate heart controls to discovery/featured ClubCards and valid Club Details, plus a persisted local summary list, remove controls, empty state/navigation, loading and retry states. Favourite list entries open Club Details using only the provider ID.
- Added 17 focused Jest tests for profile allowlisting, validation/corruption, account isolation, stale hydration, deduplication, toggles/removal, failed storage, retry-safe state and latest queued writes. Test mocks are confined to Jest.

### Changed files

- Added `src/features/favourites/types.ts`, `src/features/favourites/favouritesSlice.ts`, `src/features/favourites/storage/favouritesStorage.ts`, `src/features/favourites/components/FavouriteToggle.tsx`, `src/features/favourites/screens/FavouritesScreen.tsx`, `__tests__/favourites/favouritesSlice.test.ts` and `__tests__/favourites/favouritesStorage.test.ts`.
- Updated `src/app/store.ts`, `src/navigation/RootNavigator.tsx`, `src/features/clubs/components/ClubCard.tsx`, `src/features/clubs/screens/ClubDetailsScreen.tsx`, and the existing RTK Query adapter test to supply its test-only AsyncStorage mock.
- Updated this tracker and `AI_USAGE.md`. No dependency or blueprint changes were made.

### Verification run by Codex

| Check | Result |
|---|---|
| `npm.cmd run typecheck` | Pass |
| `npm.cmd run lint` | Pass with two existing warnings in `.github/modernize/.runtime/agent-hooks/guardModernizeDelegation.mjs`; no new T06 lint warnings |
| `npm.cmd test -- --runInBand` | Pass — 10 suites, 76 tests |
| `npm.cmd run format:check` | Pass after normalizing the seven identified T05 files to LF. |
| `npx.cmd expo-doctor` | Pass — 20/20 |
| `npx.cmd expo export --platform android` | Pass — Android bundle exported. Existing output notes Expo Router root detection (`src/app`) although the project uses React Navigation; no code/config change was made. |
| `git diff --check` | Pass; Git emitted only line-ending normalization notices. |

### Essential manual acceptance — developer-reported

| Check | Result |
|---|---|
| Add and remove favourites from Home | PASS |
| Add and remove favourites from Club Details | PASS |
| Saved clubs appear in the Favourites tab | PASS |
| Favourite state synchronizes across screens | PASS |
| Favourites remain after a full app restart | PASS |
| Favourites remain after logout and login | PASS |
| Different accounts have separate favourites | PASS |
| T05 infinite scrolling still works | PASS |
| **Total essential checks** | **8/8 PASS** |

The developer reported these results; Codex did not perform device testing. The report covers the eight essential checks only and does not claim that all 41 extended manual scenarios were performed.

### Extended manual scenarios still unverified

- Empty-state Home navigation and removal from the Favourites list itself.
- Corrupt/malformed persisted data behavior on-device.
- Storage read/write failure states and their retry flows.
- Offline rendering and club-badge fallback behavior.
- Rapid repeated heart presses, ordering and duplicate prevention under device interaction.
- Switching accounts while hydration is in flight, including stale-result and logout-failure races.
- Explicitly checking that a heart press never triggers the parent card's club navigation.

### Formatting failure investigation and resolution

The seven flagged files were `src/components/DiscoveryFooter.tsx`, `src/features/clubs/progressiveDiscovery.ts`, `src/features/clubs/requestLeague.ts`, `src/features/clubs/useClubDiscovery.ts`, `src/features/home/components/DiscoveryHeader.tsx`, `src/features/home/screens/HomeScreen.tsx` and `__tests__/clubs/progressiveDiscovery.test.ts`. `git ls-files --eol` showed `i/lf w/crlf` for all seven before correction; Git has `core.autocrlf=true`, while the repository index stores LF. Prettier's default LF output differed only in line endings: after formatting, `git diff --ignore-all-space --exit-code` reported no content differences and the normalized blob hashes matched the index. No JSX, TypeScript, tests or application logic were changed in these files. Prettier normalized the worktree endings to LF, after which the complete project format check passed.

No live football API behavior changed. The previously documented TheSportsDB limitations remain unchanged. No T07 work, dependency installation, commit or push occurred.

## T07 — Search and filtering — 2026-12-12

**Status: Pass.** Implementation and technical verification are complete. The developer reports all 15 essential Expo Go checks passed (zero failures; zero unverified essential checks). These are developer-reported device results; Codex did not perform device testing.

### API finding and implemented strategy

- Actual HTTP checks using the existing provider-approved public test key are recorded in [API_VERIFICATION.md](docs/API_VERIFICATION.md). Verified: exact `Arsenal`, partial `Arsen`, lower-case `arsenal`, and spaced `Manchester United` returned HTTP 200; `Ars` returned a single different partial match (`Arsimi`); a unique no-match term returned HTTP 200 with `teams: null`; nullable provider fields were present. The no-match `null` response is normalized to an empty result.
- Official TheSportsDB v1 documentation lists a free `searchteams.php` result cap of one record per query and premium up to 100. Actual sample queries returned one result. A missing-`t` probe returned HTTP 429 during repeated probing, so invalid-parameter semantics were inconclusive. The already-documented free 30 requests/minute limit/shared-key behavior remains relevant.
- Search debounces normalized input by 400 ms, skips remote calls below two characters and for empty input, normalizes whitespace, and uses the existing RTK Query sports API/cache. RTK Query `currentData` plus a debounced-query guard prevents stale responses from appearing for a newer input. Query serialization reuses cache across case/spacing-equivalent inputs.
- The free remote result is merged with case-insensitive matches from already-cached results for the five configured leagues. The Search tab does not prefetch all leagues. Thus the feature searches the provider’s one-result free response plus clubs cached from Home; local data is limited to previously loaded league responses (observed up to ten clubs per league), not every club worldwide. API-derived country values and five league filters are applied locally; sorting is stable A–Z/Z–A and never mutates cached arrays or causes a request.
- Favourites reuse the T06 Redux selectors/toggle and hydration protection via `ClubCard`. Detail navigation continues to pass only the club ID; React Navigation retains the Search tab screen state while returning from Club Details.

### Changed files

- Added `src/features/search/debouncedSearch.ts`, `src/features/search/searchFilters.ts`, `src/features/search/cachedClubCatalogue.ts`, `src/utils/searchText.ts`, `__tests__/search/searchFilters.test.ts` and `__tests__/search/clubSearchMapper.test.ts`.
- Modified `src/features/search/screens/SearchScreen.tsx`, `src/services/sportsApi.ts`, `src/services/clubMappers.ts`, and `__tests__/clubs/requestLeague.test.ts`.
- Updated `docs/API_VERIFICATION.md`, this tracker and `AI_USAGE.md`. No dependencies, authentication, favourites, Home pagination logic or master blueprint changes were made.

### Automated verification

The focused search/service tests passed: 3 suites, 22 tests. Final full suite: 12 suites, 95 tests passed. `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd run format:check`, `npx.cmd expo-doctor`, `npx.cmd expo export --platform android`, and `git diff --check` all exited successfully. Expo Doctor passed 20/20. Android bundling succeeded for 1,105 modules; Expo printed its existing `src/app` Expo Router root-detection notice despite the React Navigation setup. Lint has two existing unused-variable warnings in `.github/modernize/.runtime/agent-hooks/guardModernizeDelegation.mjs`, with no errors.

During the full format gate, 11 previously tracked T04/T06 files initially failed Prettier because `core.autocrlf=true` left CRLF worktree endings while the index and Prettier output use LF. The files were normalized to LF; comparison ignoring whitespace showed no source-content changes. `npm.cmd run format:check` now passes. Git emits line-ending normalization notices during `git diff --check`, which exits 0.

### Essential manual Expo Go acceptance — developer-reported

The developer reports 15/15 checks passed, with zero failures and zero unverified essential checks. Codex did not perform these device tests.

| Area | Result |
|---|---:|
| Search functionality — known club, partial name, lowercase, nonexistent-club empty state, clear search | 5/5 PASS |
| Filters and sorting — country, league, combined filters, A–Z/Z–A, reset | 5/5 PASS |
| Integration and regression — add/remove favourites, Home/Favourites synchronization, Club Details navigation and search-state preservation, network error/retry, Home infinite scroll | 5/5 PASS |
| **Total essential checks** | **15/15 PASS** |

### Remaining limitations

- No definitive invalid-parameter response was obtained; the missing-parameter probe encountered HTTP 429. The UI distinguishes the provider rate-limit response through existing sports API error handling.
- Free remote search returns one result per query. Local fallback only covers the five league datasets already fetched and cached; the Search screen deliberately does not fetch all leagues at once. No complete worldwide-search claim is made.
- No essential manual verification remained outstanding when T07 was finalized. No commit or push occurred during T07 finalization; T08 proceeded afterward in its own task.

## T08 — League features — 2026-12-12

**Status: Pass.** Implementation, live provider probes, technical checks and essential acceptance are complete. The developer reports 20/20 essential Expo Go checks passed with zero failures and zero outstanding essential checks. These are developer-reported device results; Codex did not perform physical-device testing.

### Implemented

- Added typed league summary/details/season/standing domain models, Zod-validated provider mapping, safe league website/logo URLs, null-preserving optional statistics, invalid-row rejection and stable ID deduplication.
- Extended the existing RTK Query `sportsApi` with the capped all-leagues directory, ID-based league details, provider season list, and standings by league ID plus explicit season. The existing club-by-league endpoint is reused for participating clubs; no separate HTTP client or eager five-league details requests were added. Season and standings requests start only when the Standings section is selected.
- Added verified IDs `4328`, `4335`, `4331`, `4332`, and `4334` to the five existing league configuration entries. Home now has distinct league-detail cards and retains the prior filter chips and progressive club FlatList. League logos use validated provider images where available and a Feather fallback otherwise.
- Search now has Clubs/Leagues entity selection. Clubs remains the default with its existing query, filters, sorting and favourites unchanged. League search is case-insensitive over the five configured entries plus distinct Soccer entries from the capped directory request; the UI discloses that the catalogue is incomplete.
- Replaced the League Details placeholder with About, Clubs and Standings sections. Participating clubs reuse ClubCard/FavouriteToggle and navigate by club ID. Standings preserve provider order/rank and are horizontally scrollable; missing numeric values display unavailable, and the five-row limitation is stated. Season options come from league metadata and the provider season response; the app does not infer a season from the calendar. Club Details now links to league details only when a valid provider league ID exists.
- Added mapper, standings validation, directory merge, partial/case-insensitive search and RTK endpoint/cache tests. No authentication or favourites logic was changed, and no dependency or blueprint change was made.

### Live API verification

T08 HTTP requests used the existing local public test configuration; no key is included in logs or this file. Actual endpoint counts, selected response fields, the current-season results, free caps and query notes are in [docs/API_VERIFICATION.md](docs/API_VERIFICATION.md). All five existing club-list queries returned HTTP 200 and ten valid rows; they confirmed the five league IDs and canonical names. All five `lookupleague.php` and season queries returned HTTP 200; details identified the provider's `2026-2027` current season. `lookuptable.php?l={id}&s=2026-2027` returned HTTP 200 and five rows for each configured league. These are partial free-tier datasets, not complete club rosters or tables. The directory endpoint returned ten records; country search was not selected as the application catalogue source because its observed response was partial. No 429 occurred during this T08 probe set; rate limiting was not deliberately exhausted. No historical season table coverage was claimed.

### Changed files

- Added `src/features/leagues/types.ts`, `src/features/leagues/leagueMappers.ts`, `src/features/leagues/leagueCatalogue.ts`, `src/features/leagues/cachedLeagueCatalogue.ts`, `src/features/leagues/components/LeagueBadge.tsx`, `src/features/leagues/components/LeagueCard.tsx`, `src/features/leagues/components/LeagueStandingsTable.tsx`, `__tests__/leagues/leagueMappers.test.ts`, `__tests__/leagues/leagueCatalogue.test.ts` and `__tests__/leagues/leagueApi.test.ts`.
- Modified `src/features/clubs/leagues.ts`, `src/features/clubs/screens/ClubDetailsScreen.tsx`, `src/features/home/components/DiscoveryHeader.tsx`, `src/features/home/screens/HomeScreen.tsx`, `src/features/leagues/screens/LeagueDetailsScreen.tsx`, `src/features/search/screens/SearchScreen.tsx` and `src/services/sportsApi.ts` for T08 behavior.
- Updated `docs/API_VERIFICATION.md`, this tracker and `AI_USAGE.md`. The format gate also required LF normalization in flagged previously existing T07 files: `src/features/search/cachedClubCatalogue.ts`, `src/features/search/debouncedSearch.ts`, `src/features/search/searchFilters.ts`, `src/utils/searchText.ts`, `src/services/clubMappers.ts`, `__tests__/clubs/requestLeague.test.ts`, `__tests__/search/clubSearchMapper.test.ts` and `__tests__/search/searchFilters.test.ts`; this did not change T07 logic. No dependencies or master blueprint changes were made.

### Verification run by Codex

| Check | Result |
|---|---|
| `npm.cmd run typecheck` | Pass |
| `npm.cmd run lint` | Exit 0; two existing unused-variable warnings in `.github/modernize/.runtime/agent-hooks/guardModernizeDelegation.mjs`; no T08 warnings/errors |
| `npm.cmd test -- --runInBand` | Pass — 15 suites, 111 tests (95 prior + 16 T08 tests) |
| `npm.cmd run format:check` | Pass — all configured files use Prettier style |
| `npx.cmd expo-doctor` | Pass — 20/20 |
| `npx.cmd expo export --platform android` | Pass — bundled `index.ts` (1,110 modules). Existing Expo Router root-detection message for `src/app` and Node color environment notices remain; React Navigation is still the configured architecture. |
| `git diff --check` | Pass; exit 0 with Git LF-to-CRLF normalization notices. |

The first full format check flagged 18 files. `git ls-files --eol` confirmed the previously tracked LF-in-index/CRLF-in-worktree mismatch in existing T07 files; newly added/changed T08 files were also formatted. Only flagged files were passed to Prettier, after which the complete project check passed.

### Essential manual Expo Go acceptance — developer-reported

The developer reports all 20 essential checks passed: zero reported failures and zero outstanding essential checks. Codex did not perform physical-device testing.

| Area | Result |
|---|---:|
| Home and league discovery — cards, correct details navigation, existing filters, Home infinite scroll | 4/4 PASS |
| League search — Clubs/Leagues modes, full/partial league name search, existing club search | 4/4 PASS |
| League Details — all five configured leagues, name/logo/country, description/available metadata, About/Clubs/Standings sections | 4/4 PASS |
| Clubs and standings — club records, Club Details navigation, favourites, actual ranks/points, season selection, partial coverage disclosure | 6/6 PASS |
| Integration and regression — network error/retry, back navigation/authentication/persistent favourites | 2/2 PASS |
| **Total essential checks** | **20/20 PASS** |

### Limitations and blockers

- Free `all_leagues.php` provides only ten records; the app combines those with the five curated leagues but does not claim complete world coverage. Free season discovery returns five season identifiers; historical standings were not exhaustively tested.
- Free league tables returned only five rows for each tested league and cannot be presented as complete tables. Free club lists returned ten records per league and may be incomplete.
- The T05 interpretation remains progressive client-side fetching rather than native server pagination, and lecturer/rubric approval is still uncertain. T07 club search still has its one-result remote cap plus only cached club fallback.
- No essential developer-reported device verification remains outstanding. No commit, push or T09 work occurred.

## T09 — Player and squad features — 2026-12-12

### Implementation

- Extended the existing `sportsApi` through the configured TheSportsDB v1 base query with typed RTK Query operations for club squads, player-name search, and player-by-ID details. Search arguments normalize/case-fold for cache identity; endpoint parameters are encoded by `fetchBaseQuery`. RTK Query remains the sole remote cache and the existing shared 429 cooldown/error messaging is reused.
- Added allowlisted player summary/details domain models and runtime mapping from provider records. Invalid IDs/names and malformed records are rejected, null/missing values remain unavailable, image URLs must be HTTPS, birth dates are validated, duplicates retain first provider order, and age is calculated with birthday-aware UTC calendar dates. Details include shirt number, height, weight, current club and English biography only where supplied.
- Club Details fetches and reuses only the currently opened club's cached squad, shows loading/error/retry/empty states, labels the list “Available players”, excludes records with explicit `Coaching` status, and never nests another vertical FlatList. Player cards and avatars are reusable and provide image fallback, position/number/current-club summary, separate favourite toggle, and ID-only detail navigation.
- Search now supports Clubs, Leagues and Players with Clubs still default. The existing 400 ms debounce is reused; player search waits for at least two normalized characters, uses `currentData` for the active argument, shows loading/error/empty states, and supplements the provider result only with name matches from squad query data already in RTK Query cache. It never fetches all club squads. Club-specific country/league/sort filters remain hidden outside Clubs mode.
- Player Details independently requests by `playerId`, displays available name/photo/nationality/birth date/age/position/shirt number/club/height/weight/biography, and links to Club Details only for a valid provider club ID.
- Added `player:<id>` records to the existing per-user, versioned favourites storage contract. Player snapshots contain only the ID/kind/name/image/position-and-club subtitle/date. Existing club records and key version remain unchanged; same numeric club/player IDs remain distinct. The Favourites screen now filters All/Clubs/Players and uses offline saved snapshots without detail requests. Existing hydration, serialized writes, account isolation and logout clearing behavior remain in the shared store.

### Live API verification

Actual sanitized HTTP observations, including two sampled squad IDs and exact/partial/lowercase/no-match searches, are recorded in [docs/API_VERIFICATION.md](docs/API_VERIFICATION.md). The public key and player names were not exposed. Both sampled squad requests returned 10 records; one contained a Coaching record. The no-match endpoint returned HTTP 200 with a JSON null collection. The small probe set saw no 429 and did not exhaust or independently measure the shared rate limit.

### Verification run by Codex

| Check | Result |
|---|---|
| `npm.cmd run typecheck` | Pass |
| `npm.cmd run lint` | Exit 0; two pre-existing unused-variable warnings in `.github/modernize/.runtime/agent-hooks/guardModernizeDelegation.mjs`; no T09 warnings/errors |
| `npm.cmd test -- --runInBand` | Pass — 17 suites, 125 tests (111 prior + 14 T09 tests) |
| `npm.cmd run format:check` | Pass — all configured files formatted |
| `npx.cmd expo-doctor` | Pass — 20/20 |
| `npx.cmd expo export --platform android` | Pass — Android bundle exported from `index.ts` (1,116 modules); existing `src/app` Expo Router root-detection notice and Node color-environment notice remain |
| `git diff --check` | Pass — exit 0; Git printed existing LF-to-CRLF working-copy normalization notices |

The initial Prettier check flagged 27 source/test files. `git ls-files --eol` showed LF in the index and LF in the working tree for tracked files inspected (`core.autocrlf=true`); the issue was actual Prettier formatting differences, not LF/CRLF mismatch. The flagged files were formatted, and the full-project check then passed. No application behavior was changed as part of formatting.

### Developer-reported manual acceptance

The developer reports all **25/25 essential Expo Go checks passed**, with **zero reported failures** and **zero outstanding essential manual checks**. Codex did not perform physical-device testing. No scenarios outside this essential checklist are claimed as manually verified.

| Area | Result |
|---|---:|
| Club squads — available list, player data/cards and image fallback | 4/4 PASS |
| Player Details — identity, nationality/birth date/age, position/club, biography/additional info and club navigation | 5/5 PASS |
| Player search — three search modes, full/partial/lowercase, no match, clear and state preservation | 6/6 PASS |
| Player favourites — add/remove at all three entry points, synchronization, filters, existing clubs, persistence and account isolation | 8/8 PASS |
| Integration/regression — network retry, Home scrolling, leagues, authentication and back navigation | 2/2 PASS |
| **Total essential checks** | **25/25 PASS** |

### Limitations and blockers

- TheSportsDB's free squad response was capped at 10 for each of two sampled clubs and is not guaranteed complete; player search observations do not establish comprehensive coverage. The provider includes staff records, and the implementation excludes records explicitly marked `Coaching`. **Follow-up for T12/T13:** review the provider's role/status taxonomy against additional live squad samples; other staff categories have not been characterized and must not be assumed filtered.
- The documented shared free-key limit is 30 requests/minute, but it remains provider-enforced and uncertain; T09 did not deliberately probe or exhaust the quota. Existing T05 progressive fetching is still not native server pagination and lecturer approval remains pending. T07 club search remains one remote result plus cached clubs. T08 remains limited by ten league-directory entries, ten club rows per league, five standing rows, and five season identifiers. The Expo Router root-detection notice remains despite React Navigation being used.
- No dependency or master blueprint changes, commit, push or T10 work occurred. T09 essential manual acceptance is complete; provider limitations and the non-blocking T12/T13 role-classification follow-up remain.

## T10 — Matches and results — 2026-12-12

**Status: Pass.** Implementation, technical verification and developer-reported essential manual acceptance are complete. The 30 checks below were reported by the developer; Codex did not perform physical-device testing.

### Implementation

- Added strict provider-event-to-domain mapping with validation for event/team/league IDs, dates, times, HTTPS-only badges, explicit statuses and nullable scores. Numeric zero is preserved. Invalid records are rejected and duplicate event IDs retain their first-seen order.
- Added RTK Query operations for club upcoming/recent events, league upcoming/results and independent event details. All use the existing configured base query, cache and shared 429 cooldown; no page parameters or custom fetch layer were added.
- Added the Matches tab with Upcoming/Results modes, the five configured league filters, refresh, provider-limited/empty/error states and date ordering (upcoming ascending, results descending).
- Added Home upcoming/recent previews for only the selected league, or Premier League while Home is in All Leagues mode. View All routes into Matches with mode/league parameters.
- Added deferred event sections on Club Details and League Details; those event requests begin only when the relevant section is selected. Match Details independently queries by event ID and links to club/league detail only when provider IDs validate.
- Provider time is shown as returned and labelled with timezone unspecified. The app does not infer Finished from dates or display an event score unless provider status explicitly maps to Finished and both score values are valid. Upcoming/scheduled events show VS rather than 0-0. No live-score service or complete event coverage is claimed.

### Verification performed by Codex

| Command | Result |
|---|---|
| `npm.cmd run typecheck` | PASS |
| `npm.cmd run lint` | Exit 0; two existing warnings remain in `.github/modernize/.runtime/agent-hooks/guardModernizeDelegation.mjs`; no T10 lint errors |
| `npm.cmd test -- --runInBand` | PASS — 19 suites, 135 tests (125 existing + 10 T10 tests) |
| `npm.cmd run format:check` | PASS — full configured source/test check |
| `npx.cmd expo-doctor` | PASS — 20/20 checks |
| `npx.cmd expo export --platform android` | PASS — Android bundle exported from `index.ts` (1,118 modules); existing Expo Router root-detection and Node color environment notices remain |
| `git diff --check` | PASS — exit 0; Git emitted its existing LF-to-CRLF working-copy normalization notices |

The first format check identified 27 flagged source/test files. `git ls-files --eol` showed the Windows checkout had CRLF working copies where the index stored LF, as well as formatting differences in new T10 files. Prettier was applied to that exact flagged set; formatting-only differences outside T10 were reviewed and no unrelated functional changes were found. The full format check then passed. Initial lint/type checks also found minor T10-only issues (route-param state synchronization, list empty-state typing and literal league-ID inference); these were corrected before final verification. No dependency installation or upgrade was performed.

### Live API verification and limitations

Actual HTTP probes on 2026-12-12 returned HTTP 200 for `eventsnext.php?id=133604`, `eventslast.php?id=133604`, `eventsnextleague.php?id=4328`, `eventspastleague.php?id=4328`, and `lookupevent.php` with an ID obtained from an actual returned event. Each sampled response contained one record. Upcoming scores were null. A separately sampled past-league event returned string scores including zero and explicit `strStatus=1H`; the app treats this as provider status, but does not claim live-score coverage. Detailed response fields and date/time evidence are in [docs/API_VERIFICATION.md](./API_VERIFICATION.md).

The documented free endpoint limit is one event per request for these team/league next/previous routes. The shared 30-requests/minute free-key limit remains documented but was not independently measured or deliberately exhausted. Actual event availability and fixture/results coverage are incomplete. Provider local and non-local date/time fields matched in the one inspected event but do not establish a general timezone contract; timestamp conversion is intentionally not performed. Existing T05 progressive-fetching lecturer approval uncertainty, T07 search coverage, T08 partial league/standings coverage, T09 squad/player-search coverage and the Expo Router notice remain outstanding observations.

## T11 — Settings and About — 2026-12-12

**Status: Pass.** Implementation, automated verification and developer-reported essential manual acceptance are complete. Codex did not perform physical-device testing.

### Implementation

- Reorganized Settings into Profile, Account, Application, and Session sections with reusable `SettingsSection`, `SettingsRow`, and `ProfileHeader` components.
- Profile uses the existing allowlisted authenticated user in Redux; no profile request is made. HTTPS profile images fall back to initials or a Feather user icon. Missing username/email fields have safe display fallbacks and long profile text can wrap.
- Account information explains the DummyJSON demonstration identity and local privacy/storage behavior. Application information includes the app version, sourced at runtime from the configured Expo app version, provider attribution and concise data limitations.
- About describes SoccerScore and its implemented feature areas, academic context, TheSportsDB/DummyJSON attribution with validated official links, provider coverage/timezone/live-score limitations, simulated registration, SecureStore tokens, account-scoped local favourites, logout behavior, and the absence of cross-device favourite synchronization or a production auth backend. No developer identity was added.
- Logout retains the existing confirmation and thunk. A screen-local in-flight guard prevents duplicate submissions. The existing thunk clears SecureStore tokens and remote API caches; auth and favourites reducers clear active in-memory state while the user-scoped AsyncStorage favourite record remains intact. Root navigation continues to enforce the auth boundary.
- Added focused tests for display-name, initials and missing optional profile-field fallback logic. Existing auth/favourites behavior was reused, not rewritten.

### Formatting investigation

The initial full Prettier check flagged 19 files. The tracked T10 files passed `prettier --check --end-of-line crlf`; `git ls-files --eol` showed LF in the Git index and CRLF working-tree files under `core.autocrlf=true`, so those flags were line-ending-only, not T10 formatting/content issues. T11-created files were formatted directly. `.prettierrc.json` now sets `endOfLine: auto`, preserving either checkout convention and making the full format check portable without reformatting unrelated T10 source. No application code outside T11 was altered for formatting.

### Verification performed by Codex

| Command | Result |
|---|---|
| `npm.cmd run typecheck` | PASS |
| `npm.cmd run lint` | Exit 0; two existing warnings remain in `.github/modernize/.runtime/agent-hooks/guardModernizeDelegation.mjs`; no T11 lint errors |
| `npm.cmd test -- --runInBand` | PASS — 20 suites, 139 tests (135 existing + 4 T11 profile-display tests) |
| `npm.cmd run format:check` | PASS — full configured project check |
| `npx.cmd expo-doctor` | PASS — requested final retry completed 20/20 checks. A prior attempt during implementation was interrupted by network connectivity to `exp.host`; no dependency or app configuration change was made to address it. |
| `npx.cmd expo export --platform android` | PASS — Android bundle exported from `index.ts` (1,121 modules); existing Expo Router root-detection and Node color-environment notices remain |
| `git diff --check` | PASS — exit 0; existing LF-to-CRLF normalization warnings remain |

Formatting investigation found the initial 19 warnings were T11 style formatting plus CRLF/LF checkout mismatch in already-formatted T10 files (`core.autocrlf=true`; index LF, worktree CRLF). Those T10 files passed Prettier when checked with CRLF. T11 files were formatted directly, and `.prettierrc.json` sets `endOfLine: auto` so the full check works with either Windows or LF checkout conventions without rewriting unrelated files. No dependency or master-blueprint changes were made. Existing API and tooling limitations remain documented.

### Developer-reported manual acceptance

The developer reports **23/23 essential Expo Go checks passed**, with **zero reported failures** and **zero outstanding essential checks**. Codex did not perform physical-device testing. Scenarios outside this essential checklist are not claimed as manually verified.

| Area | Developer-reported result |
|---|---:|
| Settings and profile — tab, name, username/email, image/fallback, readable scrolling | 5/5 PASS |
| About — screen, version, features/academic information, attribution, both provider links, limitations/privacy, back navigation | 8/8 PASS |
| Authentication and logout — confirmation, cancel, confirmed return to Login, protected routes, favourite restoration | 5/5 PASS |
| Regression — five tabs, Home infinite scrolling, club/league/player search, matches/details, club/player favourites | 5/5 PASS |
| **Total essential checks** | **23/23 PASS** |

### Git review and retained limitations

The Git diff is scoped to T11 implementation, focused tests, documentation, and `.prettierrc.json` line-ending behavior. No unrelated functional changes were found. `.env` remains ignored; no staged changes or private credentials were found. The `endOfLine: auto` decision accommodates Windows CRLF conversion while accepting LF files; it did not introduce unrelated source changes.

Preserve the documented T05 lecturer-approval uncertainty; T07 search, T08 league/standings, T09 player/squad and T10 fixtures/results coverage limitations; provider timezone and shared rate-limit uncertainty; the T12/T13 squad staff-role classification follow-up; two existing ESLint warnings; and Expo Router root-detection/Node color-environment notices. Scenarios beyond the 23 essential checks are not claimed as manually verified.

### Developer-reported manual acceptance

The developer reports **30/30 essential Expo Go checks passed**, with **zero reported failures** and **zero outstanding essential manual checks**. Codex did not perform physical-device testing. Scenarios outside this essential checklist are not claimed as manually verified.

| Area | Developer-reported result |
|---|---:|
| Matches tab — opening, Upcoming/Results, five leagues, selected league preservation, no fabricated upcoming scores, date/time/status display, refresh | 8/8 PASS |
| Match Details — correct ID navigation, teams/badges/scores/status/venue/league/date, club and league navigation, back navigation | 7/7 PASS |
| Home integration — upcoming/results previews, View All mode/league, selected or labelled default league, infinite-scroll regression | 5/5 PASS |
| Club and League Details — club upcoming/recent, league fixtures/results, match details navigation | 5/5 PASS |
| Error handling/regression — network retry, missing-data fallback, searches, persistent favourites, authentication/session restoration | 5/5 PASS |
| **Total essential checks** | **30/30 PASS** |

### Status mapping review

Codex reviewed the existing mapping without changing application logic. `normalizeMatchStatus` maps explicit `1H` to `in_progress`, not `finished`. `MatchCard` renders a numeric score only when the mapped status is `finished` and both scores are non-null; otherwise it renders `VS`. Therefore, an event carrying explicit `1H` cannot be presented as completed or display a final score through this card. The mapper preserves a valid zero score and keeps missing scores null. No additional T13 status-mapping follow-up is needed based on this code review; this is not a new manual test claim.

### Git review and retained limitations

The content diff is scoped to T10 implementation/tests/documentation. Git status also reports several previously tracked T09-area files as modified after the formatting pass, but their index/worktree object hashes match and they are not present in `git diff --name-only`; no unrelated functional changes were found. `.env` is ignored, no staged changes or private credentials were found, and no commit or push was made.

Preserved limitations: the five sampled match endpoints each returned one event; upcoming scores were null; one past-league response contained string-valued scores and `1H`; provider timezone semantics and complete fixture/result coverage remain unspecified/incomplete; the shared rate limit remains uncertain and was not deliberately exhausted; SoccerScore does not provide real-time live score tracking. Earlier T05 lecturer-approval uncertainty, T07 club search coverage, T08 league/standings coverage, T09 player/squad coverage and the T12/T13 squad staff-role classification follow-up remain. Existing two ESLint warnings and Expo Router root-detection/Node color-environment notices also remain documented. Scenarios outside the 30 essential manual checks are not claimed as tested.

## T12 — UI/UX refinement and branding — 2026-12-12

**Status: Pass.** The visual refresh, requested automated checks and developer-reported essential manual acceptance are complete. The developer reports 45/45 checks passed, zero reported failures and zero outstanding essential manual checks. Codex did not perform physical-device testing; scenarios outside the essential checklist are not claimed as manually verified.

### Design system and branding

- Refined the existing light theme to an emerald/slate palette: primary `#065F46`, deep emerald `#064E3B`, slate text `#0F172A`, muted text `#64748B`, background `#F8FAFC`, white surfaces, and `#E2E8F0` borders. Semantic error/success/warning colors retain text labels and accessible contrast intent; the bright accent is reserved for decoration.
- Kept system fonts and added shared line-height, icon-size and subtle shadow tokens. Raised the shared minimum touch-target token to 48 dp.
- Added an original native `BrandLockup` with a simple football-inspired geometric mark and consistent SoccerScore wordmark/tagline on authentication, Home and About. No club mark or external brand asset was used.
- Existing `assets/icon.png` and adaptive launcher artwork are still Expo starter imagery. No suitable original launcher artwork existed in the repository; a final SoccerScore launcher/adaptive icon asset remains required before submission. No application version or Expo configuration was changed.

### Screen and component refinements

- Authentication: reused the shared wordmark, retained existing RHF/Zod/auth flows, improved keyboard dismissal/scroll spacing, error association, password-toggle hit targets and existing demo-registration guidance.
- Home and discovery: applied the common palette and branding; retained the FlatList, progressive league loading, selected league, featured clubs, match previews, refresh/retry and favourite behavior.
- Clubs and leagues: refined shared club/league cards and badge containers, profile/section surfaces, selected section controls, and the standings table with provider-backed club badges and a horizontal overflow layout.
- Search and favourites: refined input/filter surfaces and wrapping chip rows; retained debounce, cached fallback, query, filtering, sorting, favourites, storage and navigation behavior.
- Players: refined cards, profile sections and accessible image labels/fallbacks. Existing provider model and queries were not rewritten.
- Matches: refined fixture cards with textual status labels styled as status pills, team badge error fallbacks, responsive Match Details scrolling and readable information cards. Scores and status mapping remain unchanged; no polling or statistics were added.
- Settings and About: reused the same SoccerScore identity and surfaced existing section components consistently; account/logout, provider links, disclosure, privacy and version behavior remain unchanged.
- Shared UI/navigation: added consistent empty/error/loading surfaces, retry labeling and feedback; refined native stack title/back tint, five-tab active/inactive treatment and safe-area-preserving layout. Screen content is centered with a maximum width on larger displays; no nested vertical list or new UI dependency was introduced.

### Accessibility, responsiveness, performance

- The shared minimum touch-target token is now 48 dp. Existing controls retain role, labels and selected/checked state, with added accessible hints for favourite controls and image labels for player/league/team artwork.
- Empty/error/loading states now include clear icon/text feedback. Match state color is supplemental to its explicit status label. Long content can scroll, filter chips can wrap, and standings remain horizontally scrollable on narrow screens. Font scaling is not disabled.
- FlatList virtualization, RTK Query cache behavior, progressive fetching, on-demand sections, auth persistence, and account-scoped favourites are preserved. Changes are presentation and responsive-container changes; request/state architecture was not replaced.

### Automated verification performed by Codex

| Command | Result |
|---|---|
| `npm.cmd run typecheck` | PASS |
| `npm.cmd run lint` | PASS, exit 0; two existing warnings in `.github/modernize/.runtime/agent-hooks/guardModernizeDelegation.mjs`; no T12 warnings |
| `npm.cmd test -- --runInBand` | PASS — 20 suites, 139/139 existing tests |
| `npm.cmd run format:check` | PASS — all configured files |
| `npx.cmd expo-doctor` | PASS — 20/20 checks |
| `npx.cmd expo export --platform android` | PASS — 1,124 modules; existing Expo Router root-detection and Node `NO_COLOR`/`FORCE_COLOR` notices remain |
| `git diff --check` | PASS — exit 0; Git reports expected LF-to-CRLF worktree normalization warnings |

An initial typecheck caught a missing `Feather` import after moving the About brand mark; Codex restored the import and the final typecheck passed. Prettier initially identified 13 edited source files; only those files were formatted, then the full-project format check passed. No dependency, package/lockfile, app configuration/version, API, or blueprint changes were made.

### Developer-reported Expo Go verification

| Area | Developer-reported result |
|---|---:|
| Authentication UI | 5/5 PASS |
| Home and discovery | 8/8 PASS |
| Details screens | 8/8 PASS |
| Search and matches | 6/6 PASS |
| Favourites and settings | 6/6 PASS |
| Navigation and responsiveness | 7/7 PASS |
| UI feedback and regression | 5/5 PASS |
| **Total essential checks** | **45/45 PASS** |

The developer reported successful checks for authentication appearance and keyboard interaction; branding and discovery; league selectors, club cards, match previews, infinite scrolling and pull-to-refresh; details screens and standings readability; search, filters and favourites persistence; Settings/About/logout; navigation, small screens, larger font scaling and long labels; loading, network errors, retry, empty/image fallbacks and session restoration. These are developer-reported device results. Codex did not perform physical-device testing, and scenarios outside the essential checklist are not claimed as manually verified.

### Follow-up and retained limitations

Code review found that `mapPlayerSummary` preserves the provider's `role` field, but squad cards do not currently present it and no role-based filtering is present. Although the sampled provider response included a `Coaching` status, T12 did not guess classification rules or change squad behavior. Reconcile explicit coach/staff records and existing T09 documentation with verified provider fields and meaningful regression tests in T13; do not guess missing classifications or claim staff are excluded until verified.

### Outstanding T13 follow-ups

1. Create original SoccerScore launcher and Android adaptive icon assets; the Expo starter launcher artwork remains in use.
2. Review and correct squad staff-role classification using verified provider fields, with meaningful regression tests. Preserve unavailable/unknown classifications rather than guessing.
3. Investigate the two existing ESLint warnings in `.github/modernize/.runtime/agent-hooks/guardModernizeDelegation.mjs`.
4. Perform the final assignment compliance and application regression review.

Preserve all previous observations: T05 progressive league fetching is not native server-side pagination and lecturer/rubric approval remains uncertain; T07 remote club/player search coverage is limited; T08 league-directory, club and standings coverage is partial; T09 player/squad coverage is partial; T10 fixtures/results are incomplete, timezone semantics are unspecified, shared rate limits remain uncertain and no quota exhaustion was attempted. The existing Expo Router root-detection and Node color-environment notices remain. No commit or push was made and T13 was not started.

### Git review

The current diff contains T12 theme, branding, UI component/screen, accessibility/responsiveness and documentation changes. No unrelated functional changes were found. There are no dependency or application-version changes, and the master blueprint is unchanged. `.env` remains ignored by `.gitignore`; the index has no staged paths, so no private credentials are staged. No commit or push was made.

## T13 — Final QA and assignment compliance — 2026-12-13

**Status: Pass — audit complete.** The supplied official assignment specification and full rubric have been audited requirement by requirement against implementation, tests, developer-reported manual checks, README, AI usage record and Git history. The traceability matrix is in [docs/FINAL_QA_REPORT.md](./docs/FINAL_QA_REPORT.md). Developer-reported manual regression is PASS (38/38); Codex automated verification is recorded separately. This closes T13, but does not mean overall assignment submission compliance is complete. T14 owns remaining submission artifacts. Lecturer acceptance of progressive league-based fetching remains unconfirmed; it is not described as native server-side pagination.

The T09/T12 staff-role discrepancy was corrected using recorded provider evidence only: status `Active` is listed as a confirmed active player; `Coaching` and missing/unrecognized classifications are kept in a distinct other/unclassified section and are not given player-favourite controls. Three focused regression tests were added for status classification, mixed/malformed records, stable deduplication and safe unknown handling. The stale README was updated to describe implemented features and preserve API limitations. No new live API probes were made; existing T09 evidence sufficed.

| Command | Result |
|---|---|
| `npm.cmd run typecheck` | PASS, exit 0 |
| `npm.cmd run lint` | PASS, exit 0; 0 errors and 2 existing warnings in `.github/modernize/.runtime/agent-hooks/guardModernizeDelegation.mjs` (`crypto` line 1 and `serializedToolInput` line 214) |
| `npm.cmd test -- --runInBand` | PASS, 20 suites / 144 tests (139 prior + 3 T13 role-classification tests + 2 registration-schema tests) |
| `npm.cmd run format:check` | PASS |
| `npx.cmd expo-doctor` | PASS, 20/20 |
| `npx.cmd expo export --platform android` | PASS, 1,124 modules from `index.ts`; JavaScript bundle export only, not an APK/release build or device test. Existing Expo Router root-detection and Node color-environment notices appeared. |
| `git diff --check` | PASS, exit 0; Git emitted expected LF-to-CRLF normalization notices for changed files |
| `npm.cmd audit --json` | 22 moderate, 0 high, 0 critical, 0 low/info; exit 1 due to advisories. No dependency changes or forced fix. |
| Environment check | `.env` ignored and untracked; `.env.example` is the only tracked environment file and contains the provider-published public test key only. |

T01–T12 device results remain developer-reported historical evidence. For T13, the developer reports all 38 essential manual checks passed; Codex did not perform physical-device testing. T14 remains Pending: required screenshots, key-decision rationales, final README/AI_USAGE reviews, narrated video, repository verification and final submission checklist are not complete. Original launcher/adaptive artwork is optional branding polish moved to T14, not an explicit rubric requirement. Retained technical limitations include unconfirmed lecturer interpretation of progressive league fetching, partial provider coverage, 22 moderate npm advisories, and two existing lint warnings. No commit/push was made; T13 did not start T14.

### Registration clarification and manual regression — developer-reported

The developer reports that the registration request succeeds but a later login attempt with those newly registered credentials fails. This is expected DummyJSON behavior: `POST /users/add` simulates creation and does not persist a login-capable account; it is not an application defect. The existing screen explains that registration is simulated, new details cannot be used to log in, and users should use a published DummyJSON demo account. It links to demo-account instructions. No authentication logic or local password storage was changed.

The developer confirms that required fields, invalid email, short password, mismatched confirmation, successful simulated registration, existing demo-account login, and multiple demo-account access all work. The developer-reported manual regression total is **38/38 PASS**, with **0 failed, 0 unavailable, and 0 not verified**. Breakdown: authentication/security 5/5; Home/infinite scrolling 6/6; clubs/leagues 4/4; squad classification correction 7/7; matches/results 4/4; favourites/persistence 6/6; reliability/UI regression 6/6. These are developer-reported Expo Go device results; Codex did not perform the device tests.

Two focused schema regression tests were added to assert missing/blank required registration fields and whitespace-only names/usernames/email, plus a too-short whitespace password. See [__tests__/auth/authSchemas.test.ts](./__tests__/auth/authSchemas.test.ts). Final verification: TypeScript PASS; ESLint PASS with two existing warnings; Jest 20 suites/144 tests PASS; Prettier PASS; Expo Doctor 20/20 PASS; Android export PASS (1,124 modules); `git diff --check` PASS. The supplied official assignment specification has now been audited; README decisions/screenshots, narrated video, original launcher assets, final public publication and lecturer pagination interpretation remain open. T14 was not started.
