# SoccerScore — Master Technical Development Specification & Execution Blueprint

**Individual project | Index suffix: 29 | Sports domain: 9 | Assigned twist: 2 — Infinite Scroll**  
**Deadline: 13 December 2026 | Version 1.0 | Planned, not implemented**

## Part 1 — Overview and execution schedule
SoccerScore is a mobile football discovery and scores application. Authenticated users explore clubs, leagues, players, upcoming fixtures and completed matches, and save favourite clubs and players locally. The application consumes external REST APIs rather than operating a custom backend or database server. All work belongs to one student; Codex assists implementation, not academic ownership.

This blueprint adapts the supplied SwiftDrop Master Workload & Execution Blueprint (pp. 1–6, 17–18): foundation lock, isolated technical modules, numbered deliverables, verification matrix and demo runbook. Team allocation, microservices and enterprise infrastructure are deliberately omitted.

### 1.1 Critical path — execute in this order
| Date / target | Tasks | Exit gate |
|---|---|---|
| Dec 11 morning / first session | T01 API feasibility; T02 foundation | Actual endpoint responses recorded; app boots |
| Dec 11 afternoon/evening | T03 auth; T04 home/clubs; T05 pagination; T06 favourites | Login → list → details → save → restart works |
| Dec 12 morning | T07 search; T08 leagues; T09 players | Verified data and navigation |
| Dec 12 afternoon/evening | T10 matches; T11 settings; T12 UI hardening | All available selected features integrated |
| Dec 13 morning | T13 automated and device tests | Typecheck, lint, tests and smoke checks pass |
| Dec 13 afternoon | T14 documentation and demo | Submission package ready; reserve buffer before actual cutoff |

**P0 = critical foundation and assignment core. P1 = selected extensions. P2 = polish.** Timebox API investigation to 60–90 minutes initially. If behind schedule, finish P0 before P1; never silently remove selected requirements. Confirm actual submission time and rubric with the student. Dates are proposed work targets, not a guarantee of completion.

### 1.2 Codex operating contract
- Read this document and any official assignment brief in the repository before changing code. The official brief overrides this plan; flag contradictions.
- Inspect existing files, git status, package.json and lockfile. Preserve user changes. Do not reinitialize a working app or change its architecture without approval.
- Implement one task at a time in dependency order. Keep a DEVELOPMENT_STATUS.md with task ID, status (pending/in progress/pass/blocked), changed files, commands, actual results and remaining issues.
- Run relevant checks after each task. Never report tests or API calls as passed unless actually executed. Do not fabricate sports data or conceal unavailable endpoints.
- Use small meaningful commits only when authorized; never force push, delete user files or commit credentials. Record AI assistance in AI_USAGE.md. Ask the student before adding paid services or changing scope.

## Part 2 — Architecture and engineering rules
### 2.1 Technology stack and rationale
| Layer | Selection | Why this choice |
|---|---|---|
| Mobile | React Native + Expo | One TypeScript codebase; faster setup than separate Kotlin/Swift apps |
| Language | TypeScript | Typed API models and navigation; fewer integration errors than plain JS |
| Navigation | React Navigation native stack + bottom tabs | Explicit auth and main flows; no need to introduce file-based routing |
| State / API | Redux Toolkit + RTK Query | Central state, request caching and lifecycle flags; avoid duplicate Axios/custom fetching layer |
| Sports | TheSportsDB | Existing football data; no need to build a sports database |
| Auth | DummyJSON | Educational mock authentication; no custom identity server |
| Forms | React Hook Form + Zod | Reusable validation and controlled input integration |
| Storage | Expo SecureStore + AsyncStorage | Secure tokens; simple persistent favourites; no SQL schema needed |
| UI | StyleSheet, Feather icons, FlatList | Native primitives, low dependency overhead, virtualized list |
| Testing | Jest, jest-expo, React Native Testing Library | Unit and component tests without a full emulator for every case |
| Tools | VS Code, Codex, Git/GitHub, Postman, Expo Go / Android emulator | Fast iteration, API evidence, version control and device verification |

### 2.2 Data flow and boundaries
```
Screens / shared UI → feature hooks → Redux Toolkit store
                                  → RTK Query → TheSportsDB (HTTPS)
                                  → RTK Query → DummyJSON (HTTPS)
Auth session → SecureStore
Favourites → Redux slice → AsyncStorage
```
Screens must not directly fetch external APIs or access storage. Services own endpoint definitions and mapping; storage adapters own persistence. Redux holds current session profile and favourite state; RTK Query owns remote cache. Never persist passwords or log tokens. Public Expo environment variables are not secret; use only provider-approved public/demo keys. A private paid API key cannot be safely hidden in a client app; request approval before introducing a proxy or backend. No custom backend, SQL database, live scores, dark mode, onboarding, match statistics or lineups in current scope.

### 2.3 Proposed folder contract
```
SoccerScore/
  App.tsx
  src/
    app/store.ts
    navigation/{RootNavigator,AuthStack,MainTabs,types}.tsx
    services/{sportsApi,authApi,mappers}.ts
    features/{auth,home,clubs,leagues,players,matches,search,favourites,settings}/
    components/  hooks/  storage/  theme/  types/  utils/
  __tests__/
  docs/API_VERIFICATION.md
  DEVELOPMENT_STATUS.md
  README.md
  AI_USAGE.md
  package.json  app.json  tsconfig.json
```
Use .ts for non-JSX files (including navigation types). Feature folders contain screens, components and feature-specific logic. Use typed route IDs, not full API objects, for details navigation. Root switches between AuthStack (Login, Register) and MainTabs (Home, Search, Matches, Favourites, Settings); shared root stack contains ClubDetails, LeagueDetails, PlayerDetails, MatchDetails and About. Android is the primary verification device; iOS support is a target, not a verified claim.

### 2.4 Data contracts
| Model | Normalized fields (nullable where provider omits data) |
|---|---|
| User | id, username, firstName, lastName, email |
| Club | id, name, badgeUrl, country, leagueId, leagueName, description, stadium, foundedYear, website |
| League | id, name, logoUrl, country, description |
| Player | id, name, photoUrl, nationality, birthDate, position, clubId, clubName, biography |
| Match | id, homeTeamId, awayTeamId, homeName, awayName, dateTime, venue, homeScore, awayScore, status |
| Standing | teamId, teamName, rank, played, won, drawn, lost, points |
| Favourite | kind: club/player, id, name, imageUrl; unique key kind:id |

Treat provider IDs as strings. Preserve null scores (not zero); display missing values as unavailable. Derive age from birth date using calendar dates. Use UTC only if provider confirms UTC; otherwise label time appropriately. Validate external website links to http/https. Store favourites under a versioned user-specific key such as soccerscore:favourites:v1:<userId>; hydrate before writing and handle corrupt JSON/storage failure. Store tokens separately in SecureStore; clear them and reset remote cache on logout.

## Part 3 — Detailed task specifications
### T01 — API feasibility lock [P0]
**Do this before building screens.** Candidate endpoints below are hypotheses to test, not confirmed free-tier contracts. Use official provider docs and Postman or curl; record date, URL with credentials redacted, parameters, HTTP status, response shape, sample IDs, limits, pagination and supported fields in docs/API_VERIFICATION.md. Test valid, empty and invalid queries. Do not commit private keys or full sensitive responses.

| Capability | Candidate endpoint / operation |
|---|---|
| Login / current user / refresh | DummyJSON POST /auth/login; GET /auth/me; POST /auth/refresh |
| Simulated registration | DummyJSON POST /users/add |
| Club discovery | TheSportsDB v1 /search_all_teams.php?l=...; test country/sport listing if supported |
| Club search / details | /searchteams.php?t=...; /lookupteam.php?id=... |
| Leagues | /all_leagues.php; /lookupleague.php?id=... |
| Player search / details | /searchplayers.php?p=...; /lookupplayer.php?id=... |
| Club squad | /lookup_all_players.php?id=... |
| Club fixtures / results | /eventsnext.php?id=...; /eventslast.php?id=... |
| League fixtures / results | /eventsnextleague.php?id=...; /eventspastleague.php?id=... |
| Standings | /lookuptable.php?l=...&s=... |
| Match details | /lookupevent.php?id=... |

Candidate bases: https://dummyjson.com and https://www.thesportsdb.com/api/v1/json/<approved-key>. Check actual endpoint names, tier restrictions and supported seasons. Prefer verified football leagues with enough teams for multiple pages. If no server pagination exists, use genuine API results with client-side batching, clearly documented as such; if the rubric mandates server pagination, escalate rather than claiming compliance. If a selected endpoint is unavailable, show an honest unavailable state and record blocker; obtain approval for alternative provider or scope change. Do not scrape or fabricate results.

### T02 — Foundation [P0; depends T01]
If repository is empty, scaffold a blank TypeScript Expo app using `npx create-expo-app@latest SoccerScore --template blank-typescript`. Otherwise retain existing setup. Use Expo-compatible versions via `npx expo install` for native dependencies; install React Navigation, Redux Toolkit, react-redux, react-hook-form, zod, @hookform/resolvers, SecureStore, AsyncStorage, safe-area-context, screens, Feather icons and compatible test/lint packages. Configure store with API reducers and middleware, Provider, navigation, theme, environment example, .gitignore, scripts for lint/typecheck/test. Use one package manager and lockfile. Run `npx expo-doctor` and `npx expo start`.

Acceptance: app opens on Android; no red screen; typed routes compile; API base configuration centralized; no secrets committed.

### T03 — Authentication [P0; depends T02]
Implement LoginScreen, RegisterScreen, authSlice, authApi and sessionStorage. Login accepts username/password, validates required fields, supports password visibility, disables duplicate submits, displays errors and uses verified DummyJSON credentials. Store access/refresh tokens securely; retrieve current user on startup and restore valid session. If expired, attempt one refresh where supported; otherwise clear session and return to login. Prevent auth screen flash while hydrating. Logout confirmation clears tokens, profile and remote cache; keep user-scoped favourites for later login.

Registration: first/last name, username, email, password and confirmation; validate email and matching passwords; proposed minimum eight characters for registration only. POST simulated registration and explicitly explain that DummyJSON does not persist new users; return to login with documented demo account instructions. Do not imply newly registered credentials can authenticate. Never store raw passwords.

Acceptance: valid login enters main tabs; invalid login shows error; restart restores valid session; logout prevents protected navigation; registration clearly simulated.

### T04 — Home and club details [P0; depends T03]
HomeScreen shows personalized greeting, featured clubs, browse leagues, upcoming matches and recent results (integrate match/league sections after T08/T10), and a vertical club discovery FlatList. Use real verified club data, badge/name/league cards, favourite toggle, loading/error/retry/empty states. Featured clubs may be a deterministic subset of real data, not a fabricated popularity ranking. ClubDetailsScreen loads by ID and displays badge, name, country, league, description/history, stadium, founding year, website and favourite button. Add squad, upcoming fixtures and results sections after T09/T10. Missing images use neutral placeholders; missing text is labeled unavailable. Avoid nesting a vertical FlatList inside a vertical ScrollView; use ListHeaderComponent for Home sections.

Acceptance: tapping a card opens correct club; back works; data is from verified API; network failure has retry; missing fields do not crash.

### T05 — Assigned twist: infinite scroll [P0; depends T04]
Implement useClubPagination and pure pagination helpers. Default batch size 10 (proposed). For verified server pagination, request next page/cursor and merge unique IDs. Otherwise cache real API dataset, apply filters/sort, then expose successive slices of 10; label implementation client-side in README. Use FlatList onEndReached, threshold 0.4, keyExtractor by ID, footer spinner and end message. Keep a synchronous in-flight guard to prevent repeated calls before React rerenders. Maintain hasMore, page/cursor, error and refreshing state. Advance page only after successful fetch; on error retain current items and retry same page. Deduplicate by stable ID; stop when provider indicates exhaustion or a documented no-progress condition. Refresh resets cursor, invalidates/refetches data, and replaces list; ignore stale results after refresh/filter changes using request generation IDs or cancellation. Do not simulate network delay to misrepresent pagination.

Acceptance: first batch visible; scrolling reveals additional unique clubs; repeated end events do not create concurrent loads; refresh resets list; end stops loading; failure permits retry. Test with a dataset exceeding two batches where available.

### T06 — Favourites [P0; depends T03/T04]
Implement favouritesSlice, persistence adapter and FavouritesScreen. Add/remove clubs from Home and ClubDetails; add/remove players from PlayerDetails after T09. Use unique kind:id keys and show selected state consistently across screens. Dedicated screen separates clubs and players, opens details, removes items and displays empty state. Persist after restart; hydrate per user and avoid cross-user leakage. Handle write failures visibly.

Acceptance: add/remove updates all screens, duplicates prevented, restart retains saved items, different account does not see previous user's favourites.

### T07 — Search and filters [P1; depends T04/T05]
SearchScreen offers Clubs, Players, Leagues categories; debounce text about 350 ms, skip blank remote queries, cancel or ignore stale responses. Club country/league filters use verified data and alphabetical sort with stable ID tie-breaker. Apply filters before client-side pagination; reset page when query/filter/sort changes. If provider search is limited, clearly label search scope. League/player results route to corresponding detail screens. Include clear filters, loading, retry and empty states.

Acceptance: known club/player/league found, no-match state correct, country/league filter and A–Z sort work, rapid typing never displays stale results.

### T08 — League discovery and details [P1; depends T01/T04]
Browse football leagues from Home and Search. LeagueDetailsScreen displays logo, name, description, participating clubs, standings, upcoming fixtures and recent results. Standings show rank, team, played and points (plus W/D/L when available). Use verified season parameter; label season and distinguish unavailable data from empty results. Club rows open ClubDetails; matches open MatchDetails after T10. Do not infer standings from incomplete match history.

Acceptance: league opens with correct ID; participating clubs navigate correctly; verified standings and fixtures display or explicit API limitation shown.

### T09 — Player details and squads [P1; depends T01/T06/T07]
Integrate club squad list and player search. PlayerDetailsScreen displays photograph, name, nationality, date of birth, calculated age, position, current club and biography. Add favourite player toggle and link to club when ID available. Use placeholders for missing photo and unavailable text; no invented biography.

Acceptance: squad/search opens correct player; age calculation handles birthdays; favourite player survives restart; unavailable squad endpoint recorded.

### T10 — Matches and results [P1; depends T01/T04/T08]
MatchesScreen has Upcoming and Results segments. Integrate corresponding sections on Home, ClubDetails and LeagueDetails using verified endpoints. MatchDetailsScreen displays home/away teams, date/time, venue and final score for completed games. Upcoming matches show scheduled time, not 0–0. Sort upcoming ascending and recent results descending; avoid duplicate events. Use provider status and nullable scores; no live-score claim.

Acceptance: fixture and completed result open correct details; scores match provider; unknown scores/venues render safely; timezone handling documented.

### T11 — Settings and About [P1; depends T03]
SettingsScreen links to About and logout confirmation. About includes app name, description, version, developer and provider attribution. Cancel logout keeps session; confirm clears session. No extra profile editing or theme toggle.

### T12 — UI and resilience [P0 for usability; P2 for polish]
Use a consistent light theme (proposed navy #0F172A, green #15803D, white backgrounds, muted slate text), shared spacing/type tokens, Feather icons, safe areas, readable contrast, touch targets around 44–48 dp, accessibility labels, keyboard-safe forms, responsive cards and image fallbacks. Every remote section distinguishes loading, error, empty and unavailable states. Avoid excessive simultaneous requests; respect rate limits and use RTK Query caching. Keep list rendering efficient. Do not add animation libraries or redesign core screens before functional gates pass.

## Part 4 — QA, traceability and submission
### T13 — Quality gates [P0]
Configure Jest/jest-expo and React Native Testing Library. At minimum implement meaningful automated tests for validation, pagination and favourites; recommended additional tests for session restoration, refresh race, missing data and search filters. Mock API/storage only in tests; production uses actual verified endpoints. Run `npm run typecheck` (tsc --noEmit), `npm run lint`, `npm test -- --runInBand`, `npx expo-doctor`. Use existing scripts if named differently. Record exact output and failures; no arbitrary coverage target unless rubric requires it.

| Test ID | Tasks | Verification / expected result |
|---|---|---|
| QA01 | T03 | Invalid form rejected; correct login and session restart |
| QA02 | T03/T11 | Simulated registration explained; cancel/confirm logout |
| QA03 | T04 | Home and correct club details; retry and empty states |
| QA04 | T05 | 10-item batches, unique IDs, no concurrent load, end reached |
| QA05 | T05 | Refresh during load ignores stale response; failed page retry |
| QA06 | T06/T09 | Club/player toggle, persistence, account isolation |
| QA07 | T07 | Search all three categories, filter, sort, no stale response |
| QA08 | T08 | League details, clubs, standings, fixture links |
| QA09 | T09 | Player details, birthday boundary, missing fields |
| QA10 | T10 | Upcoming vs completed; correct scores and venue |
| QA11 | T12 | Android small screen, keyboard, accessibility, offline/error recovery |
| QA12 | T02/T13 | Clean install, app boot, lint, typecheck, automated tests |

All tests initially NOT RUN. Mark PASS/FAIL/BLOCKED only after execution. Record screenshots or command output in docs/ where useful. Do not claim iOS testing unless performed.

### T14 — Submission and documentation [P0]
README.md: project overview, index suffix/domain/twist, prerequisites, install/run commands, demo login instructions (public demo credentials only), environment setup, architecture, screenshots, feature list, pagination approach, API attribution, limitations and test commands. AI_USAGE.md: tool, date, tasks/prompts, generated changes, student verification and corrections. DEVELOPMENT_STATUS.md: actual task and test status. Include official assignment deliverables, Git history, and demo video if required; verify rubric and submission portal separately. Do not commit node_modules, local secrets or build caches.

### 4.1 Definition of done
A task is complete only when code is integrated, relevant checks pass, actual behavior is verified, errors handled, status documented and student can explain the implementation. API-blocked tasks remain blocked, not passed. Final submission should include a runnable core even if an extension needs explicit limitation disclosure.

### 4.2 Proposed three-minute demo runbook
| Time | Action |
|---|---|
| 0:00–0:25 | Login, explain simulated registration and secure session |
| 0:25–1:10 | Home, scroll through multiple batches, refresh; explain duplicate and concurrent-load guards |
| 1:10–1:40 | Club details, save favourite, open Favourites; demonstrate persistence if time permits |
| 1:40–2:20 | Search/filter, league standings, player details and match results where verified |
| 2:20–2:45 | Show error handling, settings/logout |
| 2:45–3:00 | Explain architecture, tests and limitations |

Rehearse on actual device with a verified demo account and reliable network. Capture evidence before deadline. The exact demo duration and submission artifacts must be confirmed against the official brief.

## Part 5 — Agent kickoff prompt
Read this blueprint and the official assignment brief. Inspect the repository and existing work. Begin with T01 only: verify DummyJSON and TheSportsDB endpoints, tier limits, pagination and sample football data. Write docs/API_VERIFICATION.md and DEVELOPMENT_STATUS.md with real results. Then implement T02–T06 in order, validating each gate before moving to T07–T12. Prioritize a working core by Dec 11, extensions by Dec 12 and QA/submission by Dec 13. Use the specified stack and feature boundaries. Do not invent API responses, claim unrun tests passed, introduce a custom backend or paid API without approval, or overwrite unrelated work. At each milestone report changed files, commands executed, results, blockers and next task. Finish T13–T14 and provide an honest final traceability report.

**Open decisions:** API tier and actual endpoint support; whether client-side batching satisfies the official rubric; exact submission cutoff and required artifacts; final visual design. The official assignment PDF was not included in this request, so the student must verify these against it before implementation.
