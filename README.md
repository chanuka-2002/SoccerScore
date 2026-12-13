# SoccerScore

SoccerScore is a React Native mobile application for football discovery, club/league/player information, match fixtures/results, search, and locally saved favourites. It was developed as an individual university assignment. The assignment's original official brief was not present in the repository during T13 review; the project blueprint is therefore the available requirements reference, not proof of full rubric compliance.

## Current implementation

The application includes:

- DummyJSON demonstration login, simulated registration, secure session token storage, session restoration, protected navigation, and logout.
- Home club discovery with progressive league-by-league loading, pull-to-refresh, and ID-based club details.
- Club, league, player, squad, standings, and match details sourced from TheSportsDB where returned by its public free API.
- Search for clubs, leagues, and players; club filters and sorting.
- User-scoped local club/player favourites.
- Settings/About, shared loading/error/empty feedback, accessible controls, and centralized design tokens.

These capabilities have automated coverage recorded in [DEVELOPMENT_STATUS.md](./DEVELOPMENT_STATUS.md). Physical-device verification is developer-reported; Codex does not claim to have tested on a device. Remaining provider and submission limitations are listed below and in [docs/API_VERIFICATION.md](./docs/API_VERIFICATION.md).

## Technology stack

React Native · Expo SDK 58.1.3 · TypeScript · React Navigation · Redux Toolkit + RTK Query · DummyJSON · TheSportsDB v1 · Expo SecureStore · AsyncStorage · React Hook Form · Zod · Feather icons · StyleSheet · Jest + jest-expo · ESLint · Prettier.

## Install and run

Requirements: Node.js/npm compatible with the lockfile, Git, and Expo Go or an Android emulator for the Android test path.

```sh
npm ci
copy .env.example .env
npx.cmd expo start
```

`.env.example` contains only provider URLs and TheSportsDB's public test key `123`. `EXPO_PUBLIC_*` values are bundled into a mobile client and are not suitable for private credentials. DummyJSON registration is simulated and does not create a persistent account; use the public demo account instructions linked from the Login screen. Do not place passwords or auth tokens in environment files.

Useful checks:

```sh
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test -- --runInBand
npm.cmd run format:check
npx.cmd expo-doctor
npx.cmd expo export --platform android
```

## Project structure

```text
assets/                 Expo launcher, splash and web assets; images/ and fonts/ areas
src/app/                Redux store, hooks and global configuration
src/components/         Shared UI components
src/navigation/         Typed authentication, tabs and detail navigation
src/services/           RTK Query APIs and provider response mapping
src/features/           auth, clubs, home, leagues, players, matches, search,
                        favourites and settings modules
src/theme/              Shared design tokens
src/types/              Shared domain types
src/utils/              Shared utilities
__tests__/              Jest tests by feature/domain
docs/                   Blueprint, API evidence and final QA report
```

## Architecture overview

Screens use typed navigation and provider IDs for detail routes. RTK Query owns remote request state/cache and service-boundary mapping. Redux Toolkit owns authentication and favourites state. Expo SecureStore stores auth tokens; versioned, account-scoped AsyncStorage keys store compact favourites only. Feature modules contain their screens and feature-specific logic; shared UI and cross-cutting services are separate.

Home's All Leagues feed progressively requests the five configured league datasets as the user scrolls. TheSportsDB's verified free team-list endpoint ignores the tested `page=2` parameter, so this behavior is **client-side progressive fetching across league requests, not native server-side pagination**. Lecturer/rubric approval of this interpretation remains outstanding.

## External data and limitations

- **DummyJSON:** public demo authentication; registration is simulated. The app maps an explicit profile allowlist and stores tokens in SecureStore. This is not production identity infrastructure.
- **TheSportsDB v1:** the public free API is used for football data. Observed free responses are capped/partial: ten clubs per tested league response, ten squad records, five standings rows, and one event per sampled fixture/result request. Search and league coverage are incomplete. The documented shared rate limit is 30 requests/minute; no deliberate exhaustion test was performed. Timezone semantics remain unspecified and live-score polling is not provided.
- Only squad records with provider status `Active` are presented as confirmed active players. Explicit `Coaching` and missing/unrecognized statuses are shown separately as other or unclassified records; provider status coverage remains incomplete.

See [API verification evidence](./docs/API_VERIFICATION.md) and [final QA findings](./docs/FINAL_QA_REPORT.md) for details and caveats.

## Screenshots and submission

- Home/discovery: _capture and add during T14 after developer verification._
- Details/search/favourites: _capture and add during T14._
- Infinite-scroll interaction: _capture and add during T14._
- Demonstration video and final submission checklist: _pending T14._

The in-app wordmark is original, but the configured launcher/adaptive-icon artwork still uses the Expo starter assets. No final SoccerScore launcher icon is claimed. See [T14 readiness](./docs/FINAL_QA_REPORT.md#t14-submission-readiness).

## Key development decisions

- TheSportsDB remains the no-backend data source for limited, verified capabilities; no alternate or paid API is integrated.
- Infinite-scroll interpretation and lecturer approval are unresolved as described above.
- Full compliance cannot be confirmed until the official assignment brief/rubric is available and T14 deliverables are complete.
