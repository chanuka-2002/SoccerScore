# SoccerScore

**A football discovery app built for IN3210 Mobile Applications Development.** SoccerScore lets users discover clubs, leagues and players, follow match fixtures and results, search football data, and save favourites on their device.

| Academic context | Project details                            |
| ---------------- | ------------------------------------------ |
| Course           | IN3210 Mobile Applications Development     |
| Assignment       | Assignment 2: Build Your Own Discovery App |
| University       | University of Moratuwa                     |
| Domain           | Sports                                     |
| Assigned twist   | Infinite Scroll                            |

[![React Native](https://img.shields.io/badge/React%20Native-0.88-20232A?logo=react)](https://reactnative.dev/)
[![Expo SDK](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo)](https://expo.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Redux Toolkit](https://img.shields.io/badge/State-Redux%20Toolkit-764ABC?logo=redux)](https://redux-toolkit.js.org/)
[![Jest](https://img.shields.io/badge/Tests-Jest-C21325?logo=jest)](https://jestjs.io/)

## Features

- **Demo authentication:** sign in with DummyJSON, restore a session securely, view a personalized Home greeting, and log out. Registration is simulated by DummyJSON.
- **Club discovery:** browse featured clubs and clubs from five configured leagues—Premier League, La Liga, Bundesliga, Serie A and Ligue 1.
- **League information:** browse and search leagues, open league details, view participating clubs, and see provider-backed standings and available seasons.
- **Players and squads:** browse available squad records, search player data and open player details. Provider classifications that are missing or unrecognized are not guessed.
- **Matches and results:** browse available upcoming fixtures and results, open match details, and navigate to related club or league details.
- **Search and filtering:** search clubs, leagues and players; filter clubs by country and league; sort club results by name.
- **Persistent favourites:** save and remove club and player favourites. Favourites are stored locally, scoped to the signed-in account, and restored after an app restart.
- **Assigned infinite-scroll twist:** append additional configured league datasets as the user scrolls, with pull-to-refresh, a loading-more indicator, retry handling and duplicate prevention.
- **Responsive, accessible interface:** shared design tokens, Feather icons, loading/error/empty states, image fallbacks, and layouts designed for small screens and larger text.

## Technology Stack

| Technology                           | Responsibility in SoccerScore                                                                                            |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| React Native 0.88 + Expo SDK 58.1.3  | Cross-platform mobile UI and Expo development/runtime tools. Android/Expo Go is the verified path.                       |
| TypeScript 6                         | Strictly typed screens, feature models, API boundaries, navigation and Redux state.                                      |
| React Navigation 7                   | Authentication flow, bottom tabs and typed ID-based detail routes.                                                       |
| Redux Toolkit 2                      | Central store, authentication/favourites state, listener middleware and async thunks for session/favourite workflows.    |
| RTK Query (`@reduxjs/toolkit/query`) | Typed API endpoints, request lifecycle, remote-data cache and loading/error state for DummyJSON and TheSportsDB.         |
| DummyJSON                            | Educational demo authentication and simulated registration; it is not a production identity backend.                     |
| TheSportsDB v1                       | Public football data for clubs, leagues, players, standings and sampled fixtures/results, subject to free-tier coverage. |
| Expo SecureStore                     | Access and refresh token persistence on device. Tokens are not stored in Redux or AsyncStorage.                          |
| AsyncStorage                         | Versioned, user-scoped local persistence for favourites only.                                                            |
| React Hook Form + Zod                | Form state and runtime validation for login and registration.                                                            |
| Feather via `@expo/vector-icons`     | Icons throughout the application, including bottom navigation and shared controls.                                       |
| React Native `StyleSheet`            | Component styling using centralized theme tokens.                                                                        |
| Jest + `jest-expo`                   | Unit and feature logic tests.                                                                                            |
| ESLint + Prettier                    | Static linting and consistent formatting.                                                                                |

## Screenshots

The following gallery contains the developer-supplied application screenshots.

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/login.jpg" width="170" alt="SoccerScore Login screen" /><br /><sub>Login</sub></td>
    <td align="center"><img src="docs/screenshots/home.jpg" width="170" alt="SoccerScore Home screen" /><br /><sub>Home and discovery</sub></td>
    <td align="center"><img src="docs/screenshots/details.jpg" width="170" alt="SoccerScore details screen" /><br /><sub>Details</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/favourites.jpg" width="170" alt="SoccerScore Favourites screen" /><br /><sub>Favourites</sub></td>
    <td align="center"><img src="docs/screenshots/infinite-scroll.jpg" width="170" alt="SoccerScore infinite scroll" /><br /><sub>Infinite scroll</sub></td>
    <td></td>
  </tr>
</table>

## Getting Started

### Prerequisites

- Node.js and npm versions compatible with the checked-in dependencies and Expo SDK 58.
- Git.
- Expo Go on an Android device, or an Android emulator.
- A network connection for dependency installation and public API requests.

### Clone and install

```powershell
git clone https://github.com/chanuka-2002/SoccerScore.git
Set-Location SoccerScore
npm.cmd ci
Copy-Item .env.example .env
```

### Configure the environment

The checked-in [.env.example](./.env.example) defines:

| Variable                           | Purpose                     | Template value                            |
| ---------------------------------- | --------------------------- | ----------------------------------------- |
| `EXPO_PUBLIC_DUMMYJSON_BASE_URL`   | DummyJSON API base URL      | `https://dummyjson.com`                   |
| `EXPO_PUBLIC_THESPORTSDB_BASE_URL` | TheSportsDB v1 API base URL | `https://www.thesportsdb.com/api/v1/json` |
| `EXPO_PUBLIC_THESPORTSDB_API_KEY`  | TheSportsDB public test key | `123`                                     |

These `EXPO_PUBLIC_*` values are embedded in the client bundle and are **not secrets**. TheSportsDB key `123` is the provider-published public test key. Do not place private API keys, passwords or authentication tokens in `.env`; `.env` is excluded by `.gitignore`.

### Run with Expo Go

```powershell
npx.cmd expo start
```

Open Expo Go on the Android device and scan the terminal's QR code. The device and development machine should be able to reach each other over the network. The project also defines `npm.cmd start` and `npm.cmd run android` scripts in [package.json](./package.json).

## Demo Credentials

Use this verified public DummyJSON demo account:

| Username | Password     |
| -------- | ------------ |
| `emilys` | `emilyspass` |

Registration is **simulated**: DummyJSON's `/users/add` endpoint returns a simulated creation result but does not persist a login-capable account. Newly registered credentials therefore cannot authenticate later. Use an existing public demo account to sign in. This demo authentication is for the assignment and is not production identity infrastructure.

## Architecture Overview

The app uses a feature-based structure. Feature screens and feature-specific logic live together; cross-feature UI, navigation, services and theme tokens are shared. API responses are mapped at service boundaries into domain models.

```text
src/
├── app/                 Redux store, typed hooks and global configuration
├── components/          Shared screen, loading, error, empty and discovery UI
├── features/
│   ├── auth/            Forms, schemas, auth state, thunks and SecureStore adapter
│   ├── clubs/           Club details, cards, league config and progressive discovery
│   ├── favourites/      Favourite state, controls, screen and AsyncStorage adapter
│   ├── home/            Home screen and discovery header
│   ├── leagues/          League details, seasons and standings
│   ├── matches/          Fixtures, results and match details
│   ├── players/          Squad/player search, cards and details
│   ├── search/           Search modes, filtering and cached catalogues
│   └── settings/         Profile, settings and About
├── navigation/          Typed authentication, tab and detail navigation
├── services/            RTK Query APIs and response mapping
├── theme/               Colors, typography, spacing, borders and touch targets
├── types/               Shared football domain types
└── utils/               Shared utilities
```

```mermaid
flowchart LR
  UI[React Native screens and shared components] --> NAV[React Navigation]
  UI --> HOOKS[Typed Redux hooks and RTK Query hooks]
  HOOKS --> STORE[Redux Toolkit store]
  STORE --> SLICES[Auth and favourites slices]
  STORE --> CACHE[RTK Query reducers and middleware]
  CACHE --> AUTHAPI[Auth API endpoints]
  CACHE --> SPORTSAPI[Sports API endpoints]
  AUTHAPI --> DUMMY[DummyJSON]
  SPORTSAPI --> SPORTS[TheSportsDB v1]
  SLICES --> THUNKS[Async thunks and listener middleware]
  THUNKS --> SECURE[Expo SecureStore\nAuth tokens]
  THUNKS --> ASYNC[AsyncStorage\nUser-scoped favourites]
```

## State Management

- **Redux Toolkit store and slices** hold local application state: the allowlisted authenticated profile/session status and the active user's favourites.
- **RTK Query** owns remote API request lifecycle and cache for authentication and football endpoints. It keeps server data separate from durable local favourites and provides consistent loading, error and retry states through generated hooks.
- **Async thunks** handle session initialization/logout and favourite hydration/persistence workflows that involve asynchronous storage or API operations.
- **Listener middleware** responds to favourite changes by dispatching the persistence workflow.
- **Expo SecureStore** stores auth access/refresh tokens. Tokens are not retained in Redux state or AsyncStorage.
- **AsyncStorage** stores only compact, versioned favourite records under a user-specific key; it does not store credentials or tokens.

RTK Query was selected because this app has several remote endpoints and needs request lifecycle state and reusable cache behavior across screens. Its Redux Toolkit integration and generated query/mutation hooks reduce hand-written request/cache state, while slices and thunks remain available for local session and persistence workflows. The trade-off is that remote server state and local app state follow separate patterns, which the feature/service boundaries keep explicit.

## Assigned Twist — Infinite Scroll

The All Leagues discovery feed starts by requesting the Premier League dataset. The Home screen uses a virtualized `FlatList`; after meaningful forward scrolling, its end-reached callback asks the progressive discovery controller to fetch the next configured league dataset. Subsequent requests follow La Liga, Bundesliga, Serie A and Ligue 1. New clubs are appended in stable order and deduplicated by provider club ID.

The controller tracks the active request, failed league and feed generation. It prevents concurrent load-more requests, retries the same failed league, and ignores stale responses after refresh, selection changes or disposal. The list footer shows loading-more, retry/error and end-of-list states. Pull-to-refresh resets the sequence and forces a fresh initial dataset request.

**Pagination limitation:** TheSportsDB's verified club-list endpoint did not paginate when tested with a page parameter. SoccerScore therefore uses **progressive league-based fetching triggered by scrolling**, not native provider page-number/server-side pagination. It loads more results in successive league requests; the free provider's datasets are finite and incomplete. Lecturer acceptance of this interpretation remains unconfirmed.

## Key Decisions

> **Developer review required:** The notes below are technical prompts prepared from the implementation. They are not represented as the student's own words. Personalize and verify each explanation before submission.

### 1. Redux Toolkit and RTK Query

- **Technical problem:** coordinate shared session/favourites state with multiple remote API requests and their cache/loading/error states.
- **Alternatives:** hand-written request logic in components, using thunks for all remote requests, or another state/query library.
- **Selected approach:** Redux Toolkit slices/thunks for local state and workflows; RTK Query for API request/cache lifecycle.
- **Benefits:** shared state, typed generated hooks, centralized request state and cached API data, without storing remote data redundantly in slices.
- **Trade-offs:** two state patterns must be understood; RTK Query cache lifecycle differs from persistent app state. Explain in your own words why that separation fits this app.

### 2. Feature-based architecture

- **Technical problem:** keep auth, clubs, leagues, players, matches, search, favourites and settings maintainable as the app grows.
- **Alternatives:** place all screens together, organize only by technical layer, or group feature-specific screens and logic by domain.
- **Selected approach:** keep feature screens/models/logic under `src/features/`, with shared navigation, services, components, theme and app infrastructure outside features.
- **Benefits:** related domain code is easier to locate and evolve; reusable cross-feature infrastructure remains centralized.
- **Trade-offs:** some features contain their own nested adapters/types, and boundaries require discipline. Add your own rationale based on your development experience.

### 3. Progressive league-based infinite scrolling

- **Technical problem:** satisfy scroll-triggered progressive loading when the verified free TheSportsDB team endpoint does not support native page-number pagination.
- **Alternatives:** use only one fixed league, load every league up front, embed a paid/alternate provider, or fetch configured league datasets as the user reaches the list end.
- **Selected approach:** request the initial league first, then fetch subsequent league datasets on demand through the progressive discovery controller.
- **Benefits:** avoids requesting all configured leagues up front and exposes new clubs progressively with retry, refresh and deduplication.
- **Trade-offs:** batches are league datasets, not provider pages; the result set is finite/incomplete and lecturer approval is unconfirmed. Explain why this was selected and disclose that limitation.

## Testing and Quality Assurance

Latest recorded verification results:

- **Automated tests:** 144/144 passed across 20 Jest suites.
- **Manual regression:** 38/38 essential checks passed, as reported by the developer after Expo Go testing. Codex did not perform physical-device testing.
- **TypeScript:** PASS.
- **ESLint:** PASS, zero errors and two existing warnings in repository tooling.
- **Prettier:** PASS.
- **Expo Doctor:** 20/20 checks passed.
- **Android export:** PASS (1,124 modules); this is a JavaScript bundle export, not an APK or device test.
- **Git whitespace check:** PASS.

Commands defined in [package.json](./package.json) or used for the recorded checks:

| Check                 | Command                                  |
| --------------------- | ---------------------------------------- |
| TypeScript            | `npm.cmd run typecheck`                  |
| ESLint                | `npm.cmd run lint`                       |
| Jest                  | `npm.cmd test -- --runInBand`            |
| Prettier write        | `npm.cmd run format`                     |
| Prettier check        | `npm.cmd run format:check`               |
| Expo compatibility    | `npx.cmd expo-doctor`                    |
| Android bundle export | `npx.cmd expo export --platform android` |
| Git whitespace        | `git diff --check`                       |

Two existing ESLint warnings are in `.github/modernize/.runtime/agent-hooks/guardModernizeDelegation.mjs`; there are no ESLint errors. The Android export has also printed the existing Expo Router root-detection and Node color-environment notices. These observations are documented in [DEVELOPMENT_STATUS.md](./DEVELOPMENT_STATUS.md).

## Known Limitations

- **DummyJSON:** authentication is for demonstration. Registration is simulated and does not create a persistent account; use a public demo account. This is not production identity infrastructure.
- **TheSportsDB free tier:** observed responses are limited and do not establish complete club, league, squad, player-search, standings, fixture or result coverage. Previously sampled responses included ten clubs per tested league, ten squad records, five standings rows and one event in sampled match requests; these counts are observations, not guarantees.
- **Progressive loading:** scroll-triggered league fetching is not native page-number pagination. The endpoint ignored the tested page parameter. Lecturer acceptance remains unconfirmed.
- **Rate limits:** the provider documentation refers to a shared 30-requests-per-minute limit; actual shared quota/availability is uncertain. No deliberate quota exhaustion was performed.
- **Time and live data:** provider timezone semantics are unspecified; the app does not provide real-time live-score polling.
- **Persistence:** favourites persist locally per account on this device; they are not synchronized to a server or other devices.
- **Branding:** in-app SoccerScore branding exists, but configured launcher/adaptive icon assets still use Expo starter artwork. Original launcher artwork is optional polish and remains for later work.
- **Platform scope:** Android/Expo Go is the verified target. iOS has not been verified.

See [API_VERIFICATION.md](./docs/API_VERIFICATION.md) and the [final QA report](./docs/FINAL_QA_REPORT.md) for evidence and additional limitations.

## Demo Video

**Final narrated demonstration video (maximum three minutes):** _Link to be added after the developer records and reviews the video._

The assignment asks for an app-flow demonstration and a narrated technical/code walkthrough. The final link has not yet been supplied.

## AI Usage

AI assistance and developer verification responsibilities are recorded in [AI_USAGE.md](./AI_USAGE.md). The developer remains responsible for reviewing, understanding and personalizing explanations before submission.

## Developer

|            |                                   |
| ---------- | --------------------------------- |
| Name       | H. M. Chanuka Bandara             |
| Index      | 234029J                           |
| University | University of Moratuwa            |
| Faculty    | Faculty of Information Technology |
