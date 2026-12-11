# SoccerScore

SoccerScore is an individual university assignment for a planned React Native mobile application focused on football discovery and scores. The project is in setup/documentation; the features below are planned and must not be interpreted as implemented.

**Assignment metadata:** index suffix 29 · sports domain 9 · assigned twist 2 (infinite scroll) · deadline 13 December 2026.

## Planned features

- Authentication flow using DummyJSON, with secure token storage and clearly simulated registration.
- Football club discovery, club details and an infinite-scroll club list.
- Local, user-scoped club/player favourites.
- Search and filters for clubs, players and leagues.
- League discovery/details, standings and fixtures where provider capabilities are verified.
- Player/squad details and upcoming fixtures/results/match details where supported.
- Settings/About, accessible UI, loading/error/empty states, and automated checks.

No feature should be marked complete until implemented and verified against the blueprint acceptance criteria. Track actual progress in [DEVELOPMENT_STATUS.md](DEVELOPMENT_STATUS.md).

## Technology stack

React Native · Expo SDK 58 · TypeScript · React Navigation · Redux Toolkit + RTK Query · DummyJSON Authentication API · TheSportsDB (capabilities unverified) · Expo SecureStore · AsyncStorage · React Hook Form · Zod · Feather icons · React Native StyleSheet · Jest + jest-expo + React Native Testing Library · ESLint · Prettier.

## Requirements

- Node.js and npm compatible with the installed Expo SDK/tooling.
- Git.
- Android device with Expo Go or Android emulator for the primary target. iOS is a target, but has not been verified.

## Install and run

```sh
npm ci
npx.cmd expo start
```

Use the Expo terminal prompts to open the project on Android. Available package scripts are `npm start`, `npm run android`, `npm run ios`, and `npm run web`. The repo currently has no dedicated typecheck/lint/test scripts; invoke checks directly as configured/available. Do not install dependencies as part of this documentation setup.

If API environment configuration is needed in a later task, copy `.env.example` to a local environment file and supply only provider-approved values. Do not commit local environment files. Expo `EXPO_PUBLIC_*` variables are bundled into the client and are not suitable for private credentials.

## Project structure

```text
SoccerScore/
├── assets/                 # Existing Expo icons plus images/ and fonts/ asset areas
├── src/
│   ├── app/                 # Store, providers and global app configuration
│   ├── components/          # Shared/reusable UI
│   ├── navigation/          # Typed auth/main/detail navigation
│   ├── services/            # API clients, RTK Query and mapping
│   ├── storage/             # Secure token and persistent favourites adapters
│   ├── theme/               # Colors, typography, spacing and design tokens
│   ├── hooks/               # Shared hooks
│   ├── types/               # Shared TypeScript contracts
│   ├── utils/               # Reusable utilities
│   └── features/            # auth, home, clubs, leagues, players, matches,
│                            # search, favourites and settings
├── __tests__/               # Automated tests
├── docs/                    # Blueprint and development evidence
├── App.tsx
├── index.ts
├── app.json
├── package.json
├── package-lock.json
└── tsconfig.json
```

## Architecture overview

The planned flow is screens/shared UI → feature hooks → Redux Toolkit store. RTK Query owns remote API state/cache; service modules define requests and map provider responses. SecureStore owns auth token persistence, while AsyncStorage owns versioned, user-scoped favourites persistence. Screens should not make direct API calls or access storage adapters. Navigation uses typed routes and provider IDs for detail screens. See the [development blueprint](docs/SoccerScore_Development_Blueprint.md) for normalized data contracts, boundaries and acceptance criteria.

## External APIs and current verification status

- **DummyJSON** (`https://dummyjson.com`): planned for demo authentication. Candidate operations in the blueprint are `POST /auth/login`, `GET /auth/me`, `POST /auth/refresh`, and simulated `POST /users/add`. Credentials, refresh behavior and exact response handling have not been verified for this project. Registration does not persist a newly created login account per the blueprint.
- **TheSportsDB** (`https://www.thesportsdb.com/api/v1/json/<approved-key>`): planned football data provider. The blueprint lists candidate team, league, player, event and standings endpoints, but endpoint names, free-tier access, fields, seasons, pagination, rate limits and sample data remain unverified. Do not treat candidates as confirmed capabilities. See `docs/API_VERIFICATION.md` once T01 is performed; it has not yet been created.

No credentials or API responses are included here. Never claim live scores, server-side pagination, or endpoint support without recorded verification. The assigned infinite-scroll behavior may require client-side batching if server pagination is unavailable; this must be confirmed against the rubric and documented honestly.

## Screenshots

- Home: _placeholder — capture after implementation and device verification._
- Club details/favourites: _placeholder — capture after implementation and device verification._
- Infinite-scroll behavior: _placeholder — capture after implementation and device verification._

## Key development decisions

- API tier and endpoint capability evidence: _pending T01 verification._
- Server-side versus client-side pagination and rubric acceptance: _pending verification._
- Final visual design and exact submission cutoff/artifacts: _confirm against official assignment brief._

## Verification

The initial folder-structure setup was verified with `npx.cmd tsc --noEmit` and `npx.cmd expo-doctor` (20/20 checks passed). This does not verify planned features or external API capabilities. Current per-task status and later verification evidence belong in [DEVELOPMENT_STATUS.md](DEVELOPMENT_STATUS.md).
