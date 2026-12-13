# SoccerScore — Agent Instructions

## Project overview

SoccerScore is an individual university assignment: a planned mobile football discovery and scores app using React Native, Expo SDK 58 and TypeScript. The application is planned to use external REST APIs, with no custom backend or database server. The master requirements and acceptance criteria are in [docs/SoccerScore_Development_Blueprint.md](docs/SoccerScore_Development_Blueprint.md); read it before implementation. The official assignment brief, if added, overrides this blueprint where they conflict.

## Technology stack

- React Native + Expo SDK 58; Android is the primary verification target, iOS support is not yet verified.
- TypeScript; React Navigation (native stack and bottom tabs).
- Redux Toolkit and RTK Query; DummyJSON for educational authentication and TheSportsDB for football data, subject to endpoint/tier verification.
- Expo SecureStore for auth tokens; AsyncStorage for user-scoped favourites.
- React Hook Form + Zod, React Native StyleSheet, Feather icons, FlatList.
- Jest + jest-expo + React Native Testing Library; ESLint and Prettier are planned/installed.

Do not add, remove, or upgrade dependencies without explicit approval. Use Expo-compatible installation guidance if an approved native dependency change is later requested.

## Architecture and coding conventions

- Keep the feature-based structure under `src/features/`; shared UI belongs in `src/components/` and cross-cutting code in `app`, `navigation`, `services`, `storage`, `theme`, `hooks`, `types`, and `utils`.
- Keep screens and feature-specific logic within their feature modules. Keep non-route/non-screen shared code outside feature folders as appropriate.
- Screens must not fetch external APIs directly or access persistence adapters directly. Services define RTK Query endpoints and response mapping; storage adapters own persistence.
- Use typed navigation parameters and pass provider IDs (strings) to detail routes rather than entire API response objects.
- Use `StyleSheet` and centralized design tokens. Prefer accessible, mobile-first native primitives and virtualized `FlatList` for long lists. Avoid nested same-direction virtualized lists.
- Treat missing provider fields as nullable/unavailable. Preserve null scores; never infer or fabricate sports data, API responses, rankings, biographies, or capabilities.
- Keep changes scoped to one blueprint task at a time. Preserve user changes and existing Expo configuration/assets.

## TypeScript requirements

- Use strict, explicit types for API contracts, navigation, Redux state, callbacks, and component props. Avoid `any`; use `unknown` with validation/narrowing for untrusted data.
- Normalize provider data at the service boundary and model absent fields as nullable/optional based on verified response evidence.
- Keep provider IDs as strings. Do not claim compile verification unless `npx.cmd tsc --noEmit` was actually run successfully.

## Authentication and persistence

- Store access/refresh tokens only in Expo SecureStore. Never store raw passwords, log tokens, or commit credentials.
- AsyncStorage is for persistent favourites only, under a versioned user-specific key. Hydrate before writing, isolate users, and handle corrupt JSON and storage failures.
- Clear tokens, profile/session state, and RTK Query cache on logout. Do not persist the password.
- Treat DummyJSON registration as simulated: its `/users/add` operation does not persist a user who can later log in. Explain this honestly in UI/docs if implemented.

## Redux Toolkit and RTK Query

- Redux Toolkit owns app/session/favourites state; RTK Query owns remote request cache, lifecycle state, and invalidation.
- Register API reducers and middleware in the store. Do not add a parallel Axios/custom fetch layer unless the blueprint is deliberately revised with approval.
- Use selectors and typed hooks; keep reducers deterministic and avoid storing duplicated remote data in slices.
- Handle loading, error, empty, unavailable, retry and refresh states distinctly. Reset/invalidate remote cache on logout and relevant data changes.

## API integration and error handling

- Complete T01 before feature implementation: verify provider docs, actual endpoint paths, tier access, query parameters, response shapes, sample IDs, pagination, supported fields and rate limits. Record date, redacted URL, parameters and observed results in `docs/API_VERIFICATION.md`.
- Blueprint endpoint paths are hypotheses until verified. Never include credentials in committed URLs, logs, screenshots or reports. Public Expo environment variables are not secrets; private/paid client keys cannot be made secret in a mobile bundle. Escalate the need for a backend/proxy instead of embedding private credentials.
- Map external responses into app models in services. Validate/narrow untrusted responses, preserve null values, and label unknown times/time zones accurately.
- On unavailable endpoint/tier, record a blocker and show an honest unavailable/error state. Do not scrape, synthesize responses, silently substitute providers, or claim live scores/server pagination without evidence.

## Feature-based workflow

1. Read the blueprint and inspect current files, package metadata, lockfile and `git status`.
2. Work one task at a time in blueprint dependency order: T01, T02, then P0 core tasks before P1 extensions.
3. Before editing, identify the exact task acceptance criteria and dependencies. Implement only that task; do not expand scope or change architecture without approval.
4. Run only relevant checks requested/required for the task; record exact commands and outcomes. Do not report unrun tests or API calls as passing.
5. Update `DEVELOPMENT_STATUS.md` after every task with status, changed files, verification evidence, dependencies, blockers and next step.
6. Stop at a blocker when evidence is missing; document it rather than inventing a solution or API response.

## Testing and verification

- Follow the blueprint QA matrix. Use mocks only in tests; production integrations must use verified provider responses.
- For applicable changes, use `npx.cmd tsc --noEmit`, `npx.cmd expo-doctor`, lint and focused Jest checks; run device/API checks only when actually available. Record exact output in `DEVELOPMENT_STATUS.md`.
- Never mark a task PASS based only on code inspection. Confirm behavior against its acceptance criteria. Do not claim iOS, offline, endpoint, or device verification unless performed.

## Git conventions

- Current working branch is `dev`. Use a task-scoped branch only when requested/authorized; do not create branches, commits, tags, or push without explicit authorization.
- If commits are authorized, use small, meaningful conventional messages such as `feat(auth): add secure session storage` or `docs: record API verification results`.
- Inspect `git status` before and after work. Never overwrite unrelated changes, commit secrets, or force-push.

## Documentation and blocker discipline

- Update `DEVELOPMENT_STATUS.md` after each completed or blocked task, including actual verification results and remaining work.
- Keep the blueprint unchanged unless explicitly requested.
- Document unknowns and blockers explicitly. Do not invent API capabilities, responses, credentials, test results, developer corrections, or feature completion.

## Expo-specific project instructions

- Before writing code that touches an Expo, EAS, or React Native API, read the major Expo version in `package.json` and consult the matching versioned docs (`https://docs.expo.dev/versions/v<major>.0.0/`). For other Expo questions, consult `https://docs.expo.dev/llms.txt` and follow its links to the specific official documentation. Do not rely on memory for version-sensitive APIs.
- If a native dependency addition is explicitly approved, use `npx expo install <package>` (or `bunx` only if a `bun.lock` is present) to select SDK-compatible versions. Do not run dependency install/upgrade commands for documentation-only work.
- Common project commands: `npx expo start`, `npx expo lint`, `npx tsc --noEmit`, `npx expo-doctor`; run lint and typecheck before declaring an implementation task done. In PowerShell, use the `.cmd` shims when execution policy blocks `.ps1` shims.
- This repository's approved blueprint specifies **React Navigation** and its package dependencies. Follow that project-specific architecture rather than introducing Expo Router; routes/types belong under `src/navigation/`, and `src/app/` is for store/providers/global configuration, not file-based routes.
- If `ios/` and `android/` do not exist, they are generated by Continuous Native Generation. Never create or edit them by hand; configure native behavior through `app.json` and config plugins.
- Expo Go includes only bundled native modules. An approved new native-code library may require a development build (`npx expo run:ios|android` locally or an EAS development build).
- Prefer recommended Expo modules over third-party libraries and check available skills before an approved dependency addition.
- EAS build, submit and OTA updates are available for later authorized release work; use `bunx eas-cli` if `bun.lock` exists, otherwise `npx eas-cli@latest`.
