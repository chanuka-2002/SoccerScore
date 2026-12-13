# SoccerScore — T13 Final QA and Official Assignment Compliance

**Review date:** 2026-12-13  
**Branch:** `feature/final-qa`  
**Status:** T13 audit complete. Overall assignment submission compliance is not complete; README screenshots/decision rationales, video, public-repository verification and lecturer interpretation remain open.
**Requirements basis:** the supplied three-page [IN3210 Assignment 2 specification and rubric](./IN3210_Assignment_2_React_Native.pdf), the project blueprint, current implementation, test suite, existing developer-reported manual verification, README, AI usage record and Git history.

## Executive summary

The official specification has been read in full, including its 100-mark rubric and optional +5 bonus features. The assigned combination documented for SoccerScore is Sports + Infinite scroll. The developer reports T13 manual regression PASS (38/38; zero failed, unavailable, or not verified). Codex automated checks passed typecheck, lint (with two warnings), all 144 tests, full Prettier, Expo Doctor (20/20), Android JS bundle export, and Git whitespace validation. These are distinct verification sources. Android export is not an APK/release build or a substitute for device testing.

T13 corrected the documented squad classification discrepancy: only records explicitly carrying the observed `Active` provider status are called active players; the observed `Coaching` status and other/missing statuses are retained in a separate non-active/unclassified section. Regression coverage was added. No live provider request was repeated because the saved T09 HTTP evidence already records the status fields and another request was unnecessary.

The application substantially implements the selected sports discovery task and required core features. T13's compliance audit is complete, but overall assignment submission is not complete: TheSportsDB coverage is partial, lecturer interpretation of progressive league fetching is unresolved, README screenshots are placeholders, the README does not yet explain three distinct decisions with clear rationale, the narrated demo video is outstanding, and final public-repository verification/publication remains. The public GitHub origin and feature-based task history exist, but T13 changes are uncommitted/unpushed as instructed. npm audit also reports moderate advisories. Original launcher artwork is now classified as optional branding polish for T14, not an explicit rubric requirement.

## Official assignment traceability matrix

Status is against the literal supplied assignment, not a promise of lecturer grading. The “manual verification” column reports developer-provided results; Codex did not perform physical-device tests. Marks below are exactly the rubric category allocations; the PDF does not subdivide a category's marks among its bullets. The nine rubric categories total 100 marks; the optional bonus is up to +5.

| Official requirement | Marks | Implementation evidence | Verification evidence | Compliance status | Outstanding work |
|---|---:|---|---|---|---|
| Select domain from last index digit; Sports is one of the specified domain choices and TheSportsDB is the suggested API. The project is SoccerScore, a football discovery app. | — | The project integrates football clubs, leagues, squads, standings, players, fixtures/results through `src/services/sportsApi.ts`; README names TheSportsDB v1. | T01 recorded live endpoint checks; T04–T12 implementation and developer-reported manual evidence. | **Compliant for selected domain.** The student's actual index digits were not independently recorded in this repository. | Retain a brief note of the allocated index digits if the lecturer requires evidence of the allocation. |
| Objective: sign in, browse public-API items, open item details and save favourites. | — | Auth flow; sports discovery and ID-based details; account-scoped favourites. | 38/38 developer-reported T13 regression; historical feature-specific verification; 144 automated tests. | **Compliant for stated objective.** | No essential manual checks outstanding per developer report. |
| Select the twist from the second-last index digit. Infinite scroll is one specified twist; its requirements are progressive pages on scroll, loading-more indicator, pull-to-refresh, and no duplicates. | 10 (Twist feature) | `src/features/home/progressiveDiscovery.ts`, `useClubDiscovery.ts`, `HomeScreen.tsx`, `DiscoveryFooter.tsx`: initial Premier League request, next-league requests on scroll, append/dedupe, loading/retry/end footer, refresh and stale-response guards. | Controller tests include ordering, concurrency, retries, refresh, stale responses, empty/end behavior; T05 developer-reported 35/35; T13 manual 6/6 Home/infinite scroll and 38/38 total. | **Implemented at the user-visible behavior level; interpretation conditional.** The wording says “loads in pages as the user scrolls”; the app does so in scroll-triggered league batches. The PDF does **not** explicitly require native server-side pagination. However, batches are separate league requests, not provider page-number requests, and lecturer approval has not been supplied. | Keep the distinction explicit and obtain lecturer confirmation if possible. Do not claim server-side pagination or approval. Provider offers only a finite/incomplete free dataset. |
| User authentication: registration/login with validation; success navigates Home and displays the user's name. | 15 (Authentication & validation, including secure token storage) | DummyJSON login/profile; RHF/Zod registration and login; personalized greeting. Registration uses `/users/add` simulation and screen explains new accounts cannot log in. | Existing auth tests plus two new schema tests (missing/blank/whitespace); developer-confirmed required/email/length/mismatch checks and demo-account logins; 38/38 manual. | **Compliant, with the explicitly allowed simulated-registration behavior.** | Continue using existing public demo accounts; newly registered credentials are intentionally not persistent/authenticatable. |
| Store auth token securely; AsyncStorage/MMKV are unacceptable for tokens; logout clears session. | Included above (15) | Expo SecureStore adapter, token/session restoration and logout clearing in `src/features/auth/` and `src/storage/`; favorites alone use user-scoped AsyncStorage. | Secure storage/auth state automated tests; T03 reported session/logout checks and later regressions. Device check did not specifically confirm token renewal. | **Compliant on inspected implementation and recorded checks.** | Renewal was not specifically confirmed manually; no requirement to claim it was. |
| Use DummyJSON; simulated registration such as `POST /users/add` is allowed. | Included above (15) | `src/services/authApi.ts`; explicit user-profile allowlist, no local password persistence. | T01 actual API verification and T13 developer confirmation of expected non-persistent behavior. | **Compliant.** | None beyond honest demo-account messaging, already present. |
| Navigation: React Navigation or Expo Router; separate auth flow, bottom tabs including at least Home/Favourites, Home → Details stack, typed route params. | 10 (Navigation) | React Navigation auth stack, five tabs, detail routes passing IDs, typed route lists under `src/navigation/`. | T02 reported navigation verification; TypeScript pass; 38/38 T13 regression. | **Compliant.** | iOS is not verified; assignment does not require an iOS verification claim. Existing Expo Router root-detection notice is tooling/config output despite React Navigation use. |
| Home: public API items rendered as cards with image/icon, title, description/status, and loading/error-with-retry/empty states. | 15 (API integration & data display, including states) | Reusable club/league/player/match cards and shared loading/error/empty states; real provider-backed content only. | API verification evidence, mapping tests and T04–T12 manual reports; T13 regression 38/38. | **Compliant for sampled/available content; data coverage partial.** | Free TheSportsDB responses are capped/incomplete; never imply complete catalog or live score coverage. |
| Details screen takes item ID, not entire object; loads its own data and has favourite toggle. | Included above (15) | Club/league/player/match detail route params contain IDs; detail screens query independently; club/player favourite controls are present where applicable. | T02 typed-route tests/typecheck; T04/T06/T08/T09/T10 manual reports and T13 regression. | **Compliant.** | Provider fields may be absent; unavailable information is shown as such. |
| State: Redux Toolkit with RTK Query, thunks or Saga for async logic; explain choice in README. | 15 (State management & persistence) | Redux Toolkit store/slices, typed hooks; RTK Query APIs own remote cache; README architecture describes ownership. | TypeScript and 144 Jest tests; historical developer-reported screen/persistence checks. | **Implementation compliant; README rationale is partial.** Architecture is described, but the README does not clearly explain why this state-management choice was made. | Strengthen README rationale in a later authorized documentation task; do not infer it from implementation alone. |
| Favourites: add/remove from list and Details, Favourites tab, persistence across app restarts using persistent storage. | Included above (15) | Club/player toggle controls, Favourites tab, versioned user-scoped AsyncStorage persistence. | Storage/slice tests and developer reports: T06 8/8, T09 25/25 and T13 6/6 favourite/persistence category. | **Compliant for essential requirements.** | Persistence is local to device/account, not cloud synchronized; cloud sync is not required. |
| Consistent theme tokens and Feather icons for icons. | 10 (UI/UX & responsiveness) | Centralized tokens in `src/theme/`; source scan found app icon components import Feather; no alternate icon family found in `src`/`App.tsx`. | Typecheck/lint/format checks; T12 45/45 reported UI verification; T13 UI regression. | **Compliant on source review and reported Android checks.** | No claim about every device or assistive technology. |
| Responsive across screen sizes; touch targets at least 44 pt / 48 dp. | Included above (10) | Theme minimum touch target is 48 dp; responsive containers/layouts and scrollable sections. | T12 developer-reported responsiveness/font scaling/long-label checks; T13 regression. | **Compliant for reported device scenarios.** | No independent Codex device test. |
| TypeScript throughout, feature-based structure, ESLint passes with no errors. | 15 (Code quality & best practices) | TypeScript source and feature modules; current lint exits 0 with 0 errors. | Typecheck PASS; ESLint PASS with two warnings; 144 tests. | **Compliant for the stated no-error criterion.** | Two existing warnings are in generated modernization tooling, not app source; resolve only if that tooling is maintained. |
| At least three meaningful Jest unit tests and/or Maestro E2E tests. | Included above (15) | Project has 144 Jest tests across 20 suites covering schemas, reducers, mappers, service behavior and utilities. | `npm.cmd test -- --runInBand`: 144/144 PASS, 20/20 suites. | **Compliant; exceeds minimum count.** | Tests do not substitute for the narrated video or manual evidence. |
| Feature-based commits during the assignment; one whole-app commit loses marks. | 5 (Git history, README & Key decisions) | Git log shows separate feature commits and merges for T01–T12, rather than one monolithic app commit. | `git log --oneline --all` reviewed; history includes distinct auth, foundation, discovery, infinite-scroll, favorites, search, league, player, match, settings and UI feature commits. | **Compliant for existing development history.** | T13 audit changes are currently uncommitted/unpushed by instruction; include them in an authorized final history update. Public remote visibility/final submission link should be confirmed at hand-in. |
| README: setup, screenshots for Login/Home/Details/Favourites/twist, architecture overview, state choice, and “Key decisions” with at least three explained decisions in the student's own words. | Included above (5) | README has install/run instructions, architecture/state overview, limitations and a Key development decisions heading with bullets. | Documentation inspection. Screenshot bullets explicitly remain placeholders; rationale bullets do not clearly establish three distinct explained decisions. | **Partial.** Setup, architecture and state roles are present; screenshot evidence and three clear decision rationales are not complete. | Capture the required five screenshot areas and write three genuine decision explanations (e.g. data/state choice, folder structure, twist). Student should personally review/own the wording. |
| AI is allowed; student is responsible for every submitted line and must understand/explain it; provide AI_USAGE.md describing use and at least one output corrected/changed and why. | — | `AI_USAGE.md` describes Codex assistance, ownership/verification responsibilities, and actual test-authoring self-correction (unsupported Jest `expect` argument removed after focused test/typecheck feedback). | Documentation inspection and recorded execution evidence in AI usage log. | **Compliant.** | Student remains responsible for confirming understanding and being able to explain code. |
| Narrated demo video, maximum 3 minutes: ~1-minute app flow (login → list → details → favourite → restart → retained favourite → twist), plus ~2-minute narrated code/technology walkthrough including twist. | 5 (Demo video) | No demo video is present in the repository or evidence reviewed. | No video verification supplied. | **Pending — not compliant yet.** | Record the required narrated app flow and technical walkthrough within three minutes; verify every required scene and explanation. |
| Public GitHub repository link containing all source; release APK is optional. | Deliverable, no separate mark beyond rubric rows | `origin` points to the SoccerScore GitHub repository; source is present locally; no APK/release is required. | Local remote/history inspected; no remote access/visibility verification performed in this audit. | **Partially evidenced.** | Confirm repository is public and the submitted link opens; publish authorized final changes. APK is optional and is not a blocker. |
| Optional bonus: choose at most one listed dark-mode persistence, Reanimated interaction, or component tests with RNTL in addition to three required tests. | Up to +5 | No explicit bonus feature is claimed by this report. | No bonus-specific acceptance evidence established. | **Optional / not claimed.** | No action required for core 100-mark compliance; pursue only if desired and time permits. |
| Assignment submission deadline: 13 December 2026, 11:59 PM. | — | Deadline appears on the supplied specification. | Repository cannot establish when the student submits. | **Not assessable from source tree.** | Student must submit by the stated deadline and follow any official course submission channel/instructions. |

The other twist options (offline-first, smart search, share/deep link, personal notes/photos) are alternatives selected by different index digits, not additional requirements for this project's assigned Infinite scroll twist.

## Defects identified and corrected

### Squad role discrepancy

The existing endpoint filtered out only records whose `strStatus` was `Coaching`. Records with absent or unfamiliar statuses could therefore remain under “Available players,” and cards did not disclose provider classification. Historical T09/API documentation could be read as implying broader staff exclusion.

Correction: `classifyPlayerRole` recognizes only case-insensitive `Active` and `Coaching` (the only two sampled provider statuses); all other values are `unclassified`. Club Details now renders only `Active` entries as players, retains other records under “Other or unclassified squad records,” and labels status explicitly. Unknown/coaching records remain navigable by provider ID but do not receive a player-favourite control. Player search cards likewise show the provider role, and only confirmed active entries offer player-favourite toggles. Provider IDs, deduplication order, ID-based details, and active-player favourites remain unchanged.

New mapper/business-logic tests cover active status, coaching status, unknown and missing statuses, mixed records, malformed rows, and duplicate IDs. This does not prove that the provider’s `Active` status is always current or that every staff role has been identified; those limitations remain.

### Documentation discrepancy

The README still described the project as unimplemented and API verification as pending despite completed tasks. It has been updated to describe the current app and retain truthful provider, pagination, device, and T14 caveats. No application feature beyond the T13 classification correction was added.

No other concrete application defect requiring a T13 code correction was identified in the focused auth, pagination, favourites, API-mapper, and code-quality review. This is a review result, not a formal proof of defect absence.

## Authentication security audit

- Auth access/refresh tokens are read/written/deleted through Expo SecureStore; source review found no AsyncStorage token path.
- Login staging keeps credential bodies in a short-lived in-memory request map. RTK Query receives a generated request ID; successful login returns only an allowlisted `AuthUser`, never token fields. The login screen clears its form after success and discards the request entry in `finally`.
- Refresh response is schema-validated and stored in SecureStore. A shared in-flight promise serializes refresh; each failed authenticated request refreshes at most once and retries at most once. Temporary network failures do not automatically delete a valid stored token pair.
- Profile mapping allows only ID, username, first/last name, email and optional image. Bank/SSN/address and other provider data are dropped.
- Auth errors are sanitized; sports API errors omit raw response/request metadata (which contains the public-key URL). No application `console.log/debug/info/warn/error` calls were found in `src`.
- Logout deletes tokens before completing the state transition, resets both API caches, clears profile/session state, and remounts the unauthenticated navigation tree. If secure deletion fails, logout reports an error and does not falsely claim success.
- Registration sends a password only for the simulated `/users/add` request and returns only an acknowledgement; UI explains that the account cannot be used to sign in.
- Auth tests and historical T03 developer checks provide regression evidence. No raw credentials were exposed in this QA report.

## Infinite-scroll audit

Code review and existing controller tests confirm: Premier League is initially requested; subsequent user-scroll/load-more requests follow configured league order; club IDs are deduplicated without changing stable first-seen ordering; a synchronous phase blocks concurrent loads; failed requests retain existing clubs and retry the same league; forced refresh resets the feed; generation IDs plus `AbortController` reject stale results; component disposal blocks late updates; empty successful leagues advance only on the next explicit user action; and end state follows the configured list. Home uses a virtualized FlatList/footer, not a nested vertical list.

This is **progressive API fetching triggered by scroll across distinct league queries**, not native server-side pagination. The tested free provider endpoint ignores `page=2`; lecturer approval remains unverified.

## Favourites persistence audit

The versioned AsyncStorage key contains the user ID and compact allowlisted favourite summaries, never credentials. Hydration clears active in-memory data before loading, is guarded by account/request ID, deduplicates composite `club:<id>`/`player:<id>` keys, and validates stored JSON/version/shape. Per-user serialized write queues skip obsolete queued snapshots; persistence failures are surfaced to the UI. Logout clears active state while leaving the per-user favourite record for subsequent login. Existing unit tests cover account separation, duplicates, corrupt JSON, version mismatch and read/write failure. Developer-reported restart/logout/account-isolation checks exist for T06 and T09; they are historical device results, not performed by Codex.

## API reliability and data correctness

- Services use RTK Query and endpoint-specific mappers that narrow `unknown` response shapes, discard malformed records, preserve nullable fields, validate numeric IDs and deduplicate provider IDs.
- Team, league, player, standings and match mappings retain missing values as unavailable/null. External club website links are restricted by the existing HTTP(S) validator; image URLs require HTTPS.
- The TheSportsDB base query has a shared `Retry-After` cooldown for HTTP 429 and strips raw error bodies/request metadata. Retry remains explicit in UI.
- Match mapping preserves score zero and null separately; an explicit `1H` maps to in-progress, and match cards do not render numeric scores unless status is finished and both scores are present. Dates alone do not infer final status.
- T01/T04/T08/T09/T10 recorded HTTP evidence remains the evidence source; no additional T13 probes were needed. Do not deliberately exhaust shared quota.
- Limits remain: 10 clubs per sampled league request, 10 squad records, 5 standings records, 5 season identifiers, and one event in sampled fixture/result calls; global data/search coverage and actual quota are not established. Shared 30 req/min documentation is not an independently measured per-app guarantee.

## Branding asset status

`app.json` currently configures top-level `assets/icon.png`, Android adaptive foreground `assets/android-icon-foreground.png`, background `assets/android-icon-background.png`, monochrome `assets/android-icon-monochrome.png`, and web favicon `assets/favicon.png`. Image inspection found:

| Asset | Current dimensions | Sampled alpha | Finding |
|---|---:|---|---|
| `assets/icon.png` | 1024×1024 | Opaque | Expo starter artwork, not SoccerScore branding |
| `assets/android-icon-foreground.png` | 512×512 | Transparent | Expo starter artwork |
| `assets/android-icon-background.png` | 512×512 | Opaque | Expo starter artwork |
| `assets/android-icon-monochrome.png` | 432×432 | Transparent | Expo starter artwork |
| `assets/splash-icon.png` | 1024×1024 | Transparent | Present but not referenced by current app.json splash configuration |
| `assets/favicon.png` | 48×48 | Transparent | Expo starter artwork |

No splash image/color config is present in `app.json`. To finish branding, provide original artwork at those configured paths (or update only the corresponding app config paths): a square 1024×1024 top-level PNG; a transparent foreground and same-dimension background layer for adaptive Android icon; and a monochrome transparent mark. Keep essential adaptive foreground content inside the central 66×66 safe zone of the 108×108 layer. A matching web favicon is needed if web is a deliverable. Existing configuration already points to files, so replacement in place needs no app.json edit. Do not substitute club crests. Expo Go does not show the installed standalone launcher icon; verify via a standalone build/install in T14. Dimensions and Expo config recommendations were checked against [Expo SDK 58 app configuration](https://docs.expo.dev/versions/v58.0.0/config/app/) and [Android adaptive icon guidance](https://developer.android.com/develop/ui/compose/system/icon_design_adaptive).

## ESLint and code-quality findings

`npm.cmd run lint` exits 0 with two warnings, both in existing generated/repository tooling rather than application source:

1. `.github/modernize/.runtime/agent-hooks/guardModernizeDelegation.mjs:1` — `crypto` defined but never used (`no-unused-vars`).
2. `.github/modernize/.runtime/agent-hooks/guardModernizeDelegation.mjs:214` — `serializedToolInput` defined but never used (`no-unused-vars`).

They do not cause lint errors or point to app feature code. They were left unchanged as unrelated tooling; they should be assessed if that tooling is maintained, but do not block app compile/tests. Focused search found no `console.*` logging in `src`; reviewed type assertions are at narrowed provider/Redux/platform boundaries. No global lint rule was disabled.

## Environment, repository, and dependency audit

- `.env` is ignored by Git (`git check-ignore .env` returned `.env`) and is untracked; `.env.example` is the only tracked environment-template file. It contains service URLs and public TheSportsDB test key `123`, not private credentials.
- High-confidence current-workspace token/AWS pattern scan returned only auth/storage test files whose fixtures use test values. A history scan for AWS access-key and JWT-shaped strings returned no candidate filenames. This focused scan is not a cryptographic secret scanner; no credential-bearing values were printed.
- `git status` at task start was clean on `feature/final-qa`; T12 commit `c43d0b8` is in history. No commit/push was made. Final changes are listed in the status record.
- `npm.cmd audit --json` returned 22 moderate, 0 high, 0 critical (0 low/info) advisories; command exit code 1 reflects findings. Suggested automated fixes include incompatible major/downgrade paths, so dependencies were not changed and no forced audit fix was run.
- Existing Expo Router root-detection notice remains despite React Navigation being the configured navigation system; Android export still bundles `index.ts`. Node `NO_COLOR`/`FORCE_COLOR` warning is environment-related.

## Automated verification performed by Codex

| Command | Actual result |
|---|---|
| `npm.cmd run typecheck` | PASS, exit 0 |
| `npm.cmd run lint` | PASS, exit 0; 0 errors, 2 existing warnings above |
| `npm.cmd test -- --runInBand` | PASS, 20 suites, 144 tests (139 baseline + 3 squad-role tests + 2 registration-schema tests) |
| `npm.cmd run format:check` | PASS, all matched files formatted |
| `npx.cmd expo-doctor` | PASS, 20/20 checks |
| `npx.cmd expo export --platform android` | PASS, Android JS bundle exported from `index.ts`, 1,124 modules; not an APK or physical-device test |
| `git diff --check` | PASS, exit 0; Git notes LF-to-CRLF working-copy normalization for two edited files |
| `npm.cmd audit --json` | Findings: 22 moderate, 0 high, 0 critical, 0 low/info; exit 1 due to findings |
| `git check-ignore .env` | PASS: `.env` is ignored; no `.env` file is tracked |

The Android export emitted the existing Expo Router root-directory notice and Node color-environment notice. No dependency or app version change was made.

## T13 developer manual regression — PASS

The developer reports all 38 essential Expo Go regression checks passed: 38/38 PASS, zero failed, zero unavailable, zero not verified. These are developer-reported physical-device results; Codex did not perform device testing.


| Developer-reported manual category | Result |
|---|---:|
| Authentication and security | 5/5 PASS |
| Home and infinite scrolling | 6/6 PASS |
| Club and league features | 4/4 PASS |
| Squad classification correction | 7/7 PASS |
| Matches and results | 4/4 PASS |
| Favourites and persistence | 6/6 PASS |
| Reliability and UI regression | 6/6 PASS |
| **Total** | **38/38 PASS** |
| Failed / unavailable / not verified | **0 / 0 / 0** |
- Login: valid and invalid credentials; duplicate-submit guard.
- Registration: validation, matching password, and simulated-registration notice/demo-account route.
- Session restore and protected navigation; logout cancel/confirm; verify return to Login.
- Home discovery: progressive league loads, repeated scroll, no duplicate clubs, footer loading/end/retry.
- Pull-to-refresh during/after load; confirm stale responses do not repopulate old feed.
- Club search/details and missing-data/image fallbacks.
- League search/details and partial standings disclosure.
- Club squad: Active records under Available players; Coaching under separate section; missing/unrecognized roles not labeled active; non-active rows have no player-favourite action.
- Player search/details; provider role label; active-player favourite still works and synchronizes.
- Upcoming fixtures/results/Match Details: null/zero score and status display.
- Club and player favourites, persistence after app restart/logout/login, and separation by account.
- Offline/network failure and retry; empty states; image fallback.
- Settings/About, tab/back navigation, small viewport, font scaling and long text.
- **Outstanding and not included in the 38 checks:** installed launcher-icon verification requires original artwork and a standalone Android build/install; Expo Go is not sufficient.

## T14 submission readiness checklist

T13 is closed. These submission items remain pending and are not claimed complete:

- Capture and place the required Login, Home, Details, Favourites and twist screenshots in the README.
- Add at least three distinct, reasoned key development decisions in the student's own words; complete the final README review.
- Complete the final `AI_USAGE.md` review, including accurate AI-use disclosure and the genuine self-correction entry.
- Record the narrated demo video (maximum three minutes): app flow and twist demonstration plus narrated code/technology/twist walkthrough.
- Verify the public GitHub repository and submission URL, then publish authorized final source changes.
- Complete the final assignment submission compliance checklist and verify the deadline/channel.
- Lecturer confirmation of the progressive league-fetching interpretation remains desirable but is not represented as received. The specification does not explicitly require native server-side pagination.
- Optional branding polish: replace Expo starter launcher/adaptive-icon artwork and verify it in a standalone install. This is not an explicit rubric requirement.
- Optional release APK is not required by the supplied specification.

### Retained limitations

The official assignment audit is complete, but lecturer interpretation of scroll-triggered league batches remains unconfirmed. This is progressive fetching on scroll across distinct league requests, not native server-side pagination; the wording's user-visible behavior is implemented, while lecturer acceptance is unknown. TheSportsDB coverage is incomplete; 30 requests/minute is documented but shared quota is uncertain; status/timezone semantics are provider-dependent; the free API does not provide real-time polling. Preserve T07 search, T08 league/standings, T09 player/squad and T10 fixture/result limitations. Existing ESLint warnings, Expo Router root-detection notice, and Node color-environment notice remain. Manual checks are developer-reported; Codex did not perform physical-device testing.

## Registration finding clarification — developer-reported

The developer reports that registration succeeds but a later login attempt using newly registered credentials fails. This is expected DummyJSON behavior: `POST /users/add` simulates user creation without persistently creating a login-capable account. It is not an application defect. The developer confirms that existing demo accounts authenticate and multiple demo accounts can access the app. Authentication logic/provider was not changed; no backend or local password storage was introduced.

The current registration screen communicates all required points: registration is demonstration-only; newly registered details cannot be used to sign in; users should use an existing published DummyJSON demo account. A link opens the demo-account instructions. This was verified by code inspection in `src/features/auth/screens/RegisterScreen.tsx`.

The developer confirms required-field, email, password-length, and confirmation validation checks pass manually. Two focused tests were added to `__tests__/auth/authSchemas.test.ts`: missing fields are rejected; blank values and whitespace-only names, username, email, and under-length whitespace password are rejected. Existing valid registration, email format, minimum length, and mismatch tests remain. The developer also reports successful simulated registration and authentication using existing public demo accounts. This is not a claim that newly created accounts persist.
