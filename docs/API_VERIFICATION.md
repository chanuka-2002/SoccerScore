# T01 — External API Feasibility Verification

**Verification date:** 2026-12-11  
**Repository branch at verification:** `feature/api-verification`  
**Scope:** Real HTTP requests for DummyJSON and TheSportsDB v1; official provider documentation checked for current plan limits and pagination. No application code, dependencies, or blueprint files were changed. No response bodies containing credentials or personal values are reproduced here.

**Strategy finalization update:** 2026-12-11 — live requests were made for the five proposed club leagues to measure record counts and ID overlap before selecting progressive league loading.

## Method and evidence rules

### T04 final re-verification — 2026-12-12

The provider's [official documentation](https://www.thesportsdb.com/documentation) was rechecked and identifies `123` as its public free test key. Set `EXPO_PUBLIC_THESPORTSDB_API_KEY=123` in an ignored local `.env`, with base `https://www.thesportsdb.com/api/v1/json`. This public value is not a private credential; never embed private/paid keys in the client.

Fresh HTTP GET requests made by Codex using `/123/` returned:

| Endpoint/query | HTTP | Observed result |
|---|---:|---|
| `search_all_teams.php?l=English_Premier_League` | 200 | 10 clubs, 10 unique IDs within response |
| `search_all_teams.php?l=Spanish_La_Liga` | 200 | 10 clubs, 10 unique IDs within response |
| `search_all_teams.php?l=German_Bundesliga` | 200 | 10 clubs, 10 unique IDs within response |
| `search_all_teams.php?l=Italian_Serie_A` | 200 | 10 clubs, 10 unique IDs within response |
| `search_all_teams.php?l=French_Ligue_1` | 200 | 10 clubs, 10 unique IDs within response |
| `lookupteam.php?id=133604` | 200 | One record, matching ID 133604 |

These response sizes do not establish complete league coverage. Cross-league overlap and ignored page parameters were measured in T01 and were not remeasured here. Official documentation still states 30 requests/minute for free users and HTTP 429 when exceeded; quota exhaustion was not tested. Lecturer approval for non-native pagination remains outstanding. Incomplete standings, squads and fixtures remain provider limitations.

The developer separately reports 26/26 Expo Go checks passed with public test key 123. Codex performed the HTTP requests above, not those device tests.

### Original T01 method

- DummyJSON requests were sent with PowerShell/.NET `HttpClient`; response status and a sanitized list of JSON field names were recorded. The login and registration test values were kept in memory and are intentionally omitted here.
- TheSportsDB v1 requests used the public shared free v1 key. The key value is redacted from this report. Calls were made with `HttpClient`; all status codes and response envelope/array sizes below are observed results.
- Empty/unknown searches and the `page=2` experiment were performed as real requests. An HTTP 200 response with an empty array is recorded as an empty result, not endpoint failure.
- Provider documentation was used to interpret free-tier constraints. These are time-sensitive provider policies; recheck before implementation/submission.

## DummyJSON authentication and registration

| Operation | Actual request/result | Observed response shape | Feasibility |
|---|---|---|---|
| Login | `POST https://dummyjson.com/auth/login` — HTTP 200 using the provider-published demo account (credentials not reproduced). | `id`, `username`, `email`, `firstName`, `lastName`, `gender`, `image`, `accessToken`, `refreshToken`. | Works for a demo/mock login flow. Tokens are returned in JSON; provider docs also describe cookies. A native app can keep tokens in SecureStore and send the access token as a bearer token. |
| Current profile | `GET https://dummyjson.com/auth/me` with `Authorization: Bearer …` — HTTP 200. | Returns a broad user object; observed keys include the expected identity fields and additional fields such as `password`, `bank`, `ssn`, `address`, and `crypto`. Values are deliberately not copied here. | Works, but do not store, log, or pass through the complete response. Map only the required allowlist (`id`, `username`, `firstName`, `lastName`, `email`, and optionally `image`) and discard sensitive-looking mock fields. |
| Refresh | `POST https://dummyjson.com/auth/refresh` with the login response’s refresh token — HTTP 200. | `accessToken`, `refreshToken`. | Refresh route works in this test. Confirm token expiry and failure behavior during implementation; never log the token. |
| Registration | `POST https://dummyjson.com/users/add` — HTTP 201 and a created-user-shaped response. | Returned user fields include an `id` and profile fields (the mock payload also includes sensitive-looking fields). | The add endpoint returns success-shaped data, but does not create a persistent account. |
| Registration persistence check | After creating a test user with non-production values, attempted `POST /auth/login` with that test user's submitted values — HTTP 400, `Invalid credentials`. Test values are not recorded. | Error object contains a message. | Confirms registration is simulated/non-persistent; do not tell users they can log in with the newly registered account. |

DummyJSON documentation: [Auth](https://dummyjson.com/docs/auth) · [Users](https://dummyjson.com/docs/users).

**Security/behavior note:** DummyJSON is educational mock authentication, not production identity. Its profile endpoint returns more data than SoccerScore needs. Treat the whole response as untrusted, map an explicit allowlist, never persist raw passwords, and do not expose/log tokens or profile payloads.

## TheSportsDB v1 live endpoint results

Requests used the provider’s shared free v1 key, omitted from recorded URLs. These are actual observed responses, not inferred from documentation.

| Capability | Request path and parameters (key redacted) | HTTP / shape observed | Sample available fields (actual returned keys) |
|---|---|---|---|
| Club list | `search_all_teams.php?l=English_Premier_League` | 200; `teams` array, 10 records. | `idTeam`, `strTeam`, `strTeamAlternate`, `strTeamShort`, `intFormedYear`, `strSport`, `strLeague`, `idLeague`, `idVenue`, `strStadium`, `strLocation`, `strWebsite`, `strDescriptionEN`, `strCountry`, `strBadge`, `strLogo`, plus alternate-language descriptions and artwork fields. |
| Club detail/search | `searchteams.php?t=Arsenal`; `lookupteam.php?id=133604` | 200; `teams` array with a matching team. | Same broad team model; nullable fields are present (for example some division/metadata fields). |
| League list | `all_leagues.php` | 200; `leagues` array, 10 records. | `idLeague`, `strLeague`, `strSport`. |
| League detail | `lookupleague.php?id=4328` | 200; `leagues` array, 1 record. | `idLeague`, `strSport`, `strLeague`, `strCurrentSeason`, `strCountry`, `dateFirstEvent`, `strDescriptionEN`, social links, badge/logo/artwork. Observed current season value was `2026-2027`. |
| Player search | `searchplayers.php?p=Danny_Welbeck` | 200; `player` array, 1 record. | `idPlayer`, `idTeam`, `strPlayer`, `strTeam`, `strSport`, `strThumb`, `strCutout`, `strNationality`, `dateBorn`, `strStatus`, `strGender`, `strPosition`, `relevance`. |
| Club squad | `lookup_all_players.php?id=133604` | 200; `player` array, 10 records. | `idPlayer`, `idTeam`, related IDs, `strNationality`, `strPlayer`, `strTeam`, `strSport`, `dateBorn`, `strStatus`, `strDescriptionEN`, `strPosition`, `strThumb`, `strCutout`, many nullable biography/artwork/profile fields. Returned records included coaching staff as well as players, so filter/display by actual provider role/status only where evidenced. |
| Standings | `lookuptable.php?l=4328` (league details identified the current season) | 200; `table` array, 5 records. | `idStanding`, `intRank`, `idTeam`, `strTeam`, `strBadge`, `idLeague`, `strLeague`, `strSeason`, `strGroup`, `strForm`, `strDescription`, `intPlayed`, `intWin`, `intLoss`, `intDraw`, `intGoalsFor`, `intGoalsAgainst`, `intGoalDifference`, `intPoints`, `dateUpdated`. Current free result was only five rows, not a full 20-team Premier League table. |
| Team upcoming fixture | `eventsnext.php?id=133604` | 200; `events` array, 1 record. | Event model includes `idEvent`, `idLeague`, `strSeason`, `strTimestamp`, `strEvent`, `dateEvent`, `dateEventLocal`, `strTime`, `strTimeLocal`, home/away team names and IDs/badges, nullable scores, `strStatus`, `idVenue`, `strVenue`, and artwork. |
| Team recent result | `eventslast.php?id=133604` | 200; `results` array, 1 record. | Event fields include `idEvent`, `idLeague`, `strSeason`, `strTimestamp`, `dateEvent`, `dateEventLocal`, `strTime`, `strTimeLocal`, `strHomeTeam`, `strAwayTeam`, `idHomeTeam`, `idAwayTeam`, `intHomeScore`, `intAwayScore`, `strStatus`, and venue/artwork fields. Preserve nullable scores; do not coerce unknown values to zero. |
| League upcoming fixtures | `eventsnextleague.php?id=4328` | 200; `events` array, 1 record. | Event fields include season, time fields, team IDs/names, venue, status and nullable scores. |
| League past results | `eventspastleague.php?id=4328` | 200; `events` array, 1 record. | Event fields include completed status and scores; score values are represented as strings in the observed response. Normalize carefully. |
| Match detail | `lookupevent.php?id=2494134` | 200; `events` array, 1 record. | Event detail object returned with the same event fields, including IDs, season, times, teams, nullable scores, status and venue; map only normalized fields needed by the UI. |
| Empty/unknown query | `searchteams.php?t=` and `search_all_teams.php?l=No_Such_Football_League_T01` | Both 200; `teams` array empty. | Empty result is distinct from transport/API error. |

## T07 — Club search endpoint verification — 2026-12-12

Requests below used the provider-approved public test key already configured locally; the key is omitted from URLs and output. Queries were sent to `GET /searchteams.php?t=<URL-encoded-club-name>` using the existing v1 base URL. Results are small observations of the free test endpoint, not a promise of complete global search coverage.

| Query / case | HTTP and observed result |
|---|---|
| Exact `Arsenal` | 200; one valid club, ID `133604`, name `Arsenal`. |
| Partial `Arsen` | 200; one valid club, ID `133604`, name `Arsenal`. |
| Short partial `Ars` | 200; one valid club, `Arsimi`; Arsenal was not in this response. |
| Lowercase `arsenal` | 200; one valid club, name `Arsenal`. |
| Name with a space `Manchester United` | 200; one valid club, name `Manchester United`. Spaces were URL-encoded in the request. |
| No match `NoSuchSoccerClub987654` | 200; `teams: null`. This differs from the earlier empty-query probe, which returned an empty array. Both are normalized to an empty result in the app. |
| One-character `a` | 200; one valid record, `AaB`. The application does not send one-character searches remotely. |
| Missing `t` parameter | A follow-up during the same burst returned HTTP 429; this does not establish how the endpoint validates a missing parameter. |

Nullable fields were present in matched club records (including null division and language-description fields). The existing team mapper safely maps the fields used by SoccerScore and keeps missing country, badge and league values nullable. Search results are runtime-validated, invalid club records are discarded, and stable provider IDs are deduplicated.

The provider's current [official API documentation](https://www.thesportsdb.com/documentation) specifies **one result per free `searchteams.php` request** (premium documentation lists up to 100). The tests above each returned one record; this is consistent with, but does not independently establish, the provider limit. No `page`, offset or cursor behavior is documented for this search endpoint. Do not treat it as comprehensive worldwide search. During repeat probes a 429 was observed; the existing shared-key cooldown handles that status. The previously documented 30-requests/minute free limit remains, and the shared key can have other callers.

**T07 strategy:** issue a debounced RTK Query name search for normalized queries of at least two characters, then merge the single provider result with locally filtered clubs already present in the five verified league RTK Query caches. The cache fallback recovers other matching clubs from those loaded datasets when the provider's free one-result response is incomplete. Search does not prefetch all leagues and cannot see uncached clubs locally; the available league catalogue is itself limited (observed up to 10 clubs per league). Present this as search across the provider's narrow free result plus currently cached league data, not a complete worldwide club directory. Country/league filtering and sorting are local operations and issue no additional requests.

No invalid-parameter response beyond the rate-limited missing-parameter probe is claimed. No premium key, paid service or alternate provider was used.

## Five-league club dataset comparison

Actual GET requests to `search_all_teams.php?l=<league-slug>` were made for each league below using the shared free v1 key (not recorded). Each response was HTTP 200, contained 10 rows with non-empty `idTeam` and `strTeam`, and every row's `strLeague` matched the requested league. IDs were treated as strings and deduplicated within and across the five result sets.

| Requested league | `l` parameter | Rows / unique IDs | Returned `strLeague` | First three returned team names |
|---|---|---:|---|---|
| Premier League | `English_Premier_League` | 10 / 10 | English Premier League | Arsenal; Aston Villa; Bournemouth |
| La Liga | `Spanish_La_Liga` | 10 / 10 | Spanish La Liga | Athletic Bilbao; Atlético Madrid; Barcelona |
| Bundesliga | `German_Bundesliga` | 10 / 10 | German Bundesliga | Augsburg; Bayer Leverkusen; Bayern Munich |
| Serie A | `Italian_Serie_A` | 10 / 10 | Italian Serie A | AC Milan; Atalanta; Bologna |
| Ligue 1 | `French_Ligue_1` | 10 / 10 | French Ligue 1 | Angers; Auxerre; Brest |

**Combined set:** 50 rows and **50 unique club IDs**. All pairwise league comparisons had zero shared `idTeam` values. This confirms five separate, usable result sets at verification time; it does not establish that any individual league is complete. The documented free result cap is 10 teams per request, while each of these five leagues contains more teams than returned in this response.

### Free-tier limits reported by TheSportsDB

The official [v1 API documentation](https://www.thesportsdb.com/documentation) reports a shared free API key and **30 requests/minute** for free users (premium 100/minute; business 120/minute). It lists endpoint-specific free/premium result limits; relevant entries include:

| Endpoint family | Free limit | Premium limit | Practical impact |
|---|---:|---:|---|
| Search team (`searchteams.php`) | 1 | 100 | Free search is intentionally narrow (the docs show a single search term such as Arsenal), not a broad multi-result discovery query. |
| List teams by league/country/sport (`search_all_teams.php`) | 10 | 3,000 | One free request gives at most 10 clubs; observed EPL response contained 10. |
| All leagues (`all_leagues.php`) | 10 | 3,000 | Observed response contained 10 leagues. |
| Players for a team (`lookup_all_players.php`) | 10 | 3,000 | Observed squad response contained 10; likely incomplete for a full senior squad and included coaching staff. |
| Current league table (`lookuptable.php`) | 5 | 100 | Documentation limits table lookup to featured soccer leagues; observed Premier League table contained 5 rows, insufficient for the complete table. |
| Team next/previous events | 1 | 10 | Docs state free key only shows the home event. Observed requests returned one item. |
| League next/previous events | 1 | 20 | Observed next and past list requests each returned one item. |
| Global API rate | 30/min | 100/min | Avoid request bursts and cache via RTK Query. |

The official docs’ v1 endpoint schemas list specific query inputs (`l`, `c`, `s`, or `id` as applicable) but do not document a page/offset/cursor parameter for club listing or schedule endpoints. Premium v2 is described separately and requires a premium key.

## Infinite scroll / pagination finding and final proposed strategy

- Tested the exact same league-list request once without a page parameter and once with `&page=2`. Both returned HTTP 200 and 10 teams, and the returned team ID lists were identical. `page=2` is ignored; this is not native pagination.
- The official TheSportsDB v1 docs do not define page/offset/cursor for the tested list endpoints. The free endpoint cap is 10 teams per list request. The current EPL list therefore cannot provide the blueprint’s proposed 10-item batch two and beyond from that single request.
- **Selected proposal — progressive league loading:** on opening club discovery, fetch the Premier League result set and display its 10 clubs. When the user reaches the end of the currently loaded clubs, fetch the next configured league in order (La Liga, Bundesliga, Serie A, Ligue 1), append its real results, and deduplicate by `idTeam`. Cache each successful league response. Allow at most one next-league request in flight; advance the league cursor only after success; on failure retain existing clubs and retry the same league; stop after the final configured league. If a future response is empty or has fewer than 10 entries, still advance only after a successful response and continue to the next league when the user reaches the loaded end. This is **client-side progressive fetching across distinct league queries**, not a provider page/cursor, not native server-side pagination, and not a complete global club catalogue.
- Based on the current test, this proposal can append five distinct 10-club sets to form a 50-ID finite list. Every request consumes quota; respect the official 30-requests/minute free limit, avoid prefetch bursts, and use RTK Query caching so revisiting the screen does not unnecessarily reload successful league sets. Provider data can change, so runtime code must still deduplicate and handle changed/empty results.
- **Assignment wording:** the blueprint’s T01 says, “If no server pagination exists, use genuine API results with client-side batching, clearly documented as such; if the rubric mandates server pagination, escalate rather than claiming compliance.” T05 also specifies client-side slices when server pagination is unavailable. This supports proposing the strategy, but the official assignment rubric/lecturer’s interpretation has not been supplied or approved. Treat lecturer approval as outstanding; do not claim the mandatory infinite-scroll requirement is accepted until confirmed.
- **If server pagination or complete league coverage is mandatory:** TheSportsDB free tier is not suitable for that requirement. Do not claim compliance based on `page=2`; obtain approval to change provider or scope.

## Alternative providers investigated (documentation review; not called live)

1. **API-Football / API-SPORTS** — Official docs describe response paging (including a `page` query parameter) and broad football endpoints; the official free plan currently lists 100 requests/day and 10 requests/minute, with free-plan season availability limited. This is the closest functional alternative for server-paged football data. It requires an account/API key. A key embedded in an Expo mobile bundle is extractable; protecting it properly would require a server-side proxy, which conflicts with this assignment’s no-custom-backend constraint unless the student approves a scope change. The 100/day quota can also be tight during development. Sources: [pricing](https://www.api-football.com/pricing), [v3 documentation](https://www.api-football.com/documentation-v3), [pagination/quota guidance](https://www.api-football.com/news/post/how-to-optimize-api-sports-calls-and-quota-usage).
2. **football-data.org** — Official documentation includes limit/offset parameters for paged collection endpoints. Its free plan currently lists 12 competitions, fixtures/results/league tables (scores/schedules may be delayed), and 10 requests/minute. It is a plausible fixtures/results/table source but is not a demonstrated full replacement for player profile and squad needs; authenticated token handling in a mobile client also requires a conscious exposure decision. Sources: [pricing](https://www.football-data.org/pricing), [coverage](https://www.football-data.org/coverage), [v4 quickstart/API docs](https://www.football-data.org/documentation/quickstart).

These are feasibility candidates only; neither was integrated, registered for, or live-tested during T01.

## Recommended API strategy

- Keep DummyJSON only as clearly labeled educational/mock authentication. Use SecureStore for tokens, expect simulated registration, and map an allowlisted profile object; never persist passwords or broad profile responses.
- TheSportsDB v1 is feasible for basic club search/details, a limited league list/details, player search/details, a partial squad, a partial table, and a small number of fixtures/results. Keep it as the current no-backend data source only if partial free-tier data is acceptable and all capped/empty states are disclosed.
- Proposed infinite-scroll implementation is progressive fetch of the five verified league datasets, with ID deduplication and RTK Query caching. It is client-side progressive loading—not native server pagination—and yields only the observed 50-club snapshot, not complete league rosters or global coverage. Lecturer/rubric approval remains outstanding.
- Keep incomplete standings (5 rows), squads (10 records, including staff), and fixtures/results (one item per tested free schedule request) explicitly labeled as provider limitations; do not imply these are complete.
- If mandatory infinite scroll means server page/cursor requests, request developer approval to evaluate API-Football or another paginated provider and separately resolve key exposure (an approved backend/proxy or explicit acceptance of a client-exposed key). `football-data.org` may complement match/league data, but does not appear sufficient alone for all planned player/squad requirements.
- No provider switch, paid service, backend, feature implementation, dependency change, commit, or push was performed.

## Sources

- [DummyJSON authentication documentation](https://dummyjson.com/docs/auth)
- [DummyJSON users documentation](https://dummyjson.com/docs/users)
- [TheSportsDB v1 API documentation and free limits](https://www.thesportsdb.com/documentation)
- [TheSportsDB free API overview](https://www.thesportsdb.com/API.php)
- [API-Football pricing](https://www.api-football.com/pricing)
- [API-Football v3 docs](https://www.api-football.com/documentation-v3)
- [football-data.org pricing](https://www.football-data.org/pricing)
- [football-data.org coverage](https://www.football-data.org/coverage)
- [football-data.org quickstart/API docs](https://www.football-data.org/documentation/quickstart)

## T08 — League endpoints and free-tier feasibility — 2026-12-12

Requests used the already configured, provider-approved public test key from the ignored local `.env`; credentials are omitted. No deliberate rate-limit threshold test or paid endpoint was used. Endpoint definitions and documented quotas were checked against [TheSportsDB API documentation](https://www.thesportsdb.com/documentation) and its [v1 guide](https://www.thesportsdb.com/docs_api_guide.php).

### Five configured league IDs and teams

Fresh `GET search_all_teams.php?l=<verified T01 query>` probes returned HTTP 200 for each league, with ten valid clubs per response. The first valid team record confirmed the returned league ID, canonical API name and country:

| Configured league | Verified ID | Canonical API name | Country | Club rows |
|---|---:|---|---|---:|
| Premier League | `4328` | English Premier League | England | 10 |
| La Liga | `4335` | Spanish La Liga | Spain | 10 |
| Bundesliga | `4331` | German Bundesliga | Germany | 10 |
| Serie A | `4332` | Italian Serie A | Italy | 10 |
| Ligue 1 | `4334` | French Ligue 1 | France | 10 |

These are capped available records, not complete league club lists. An additional request with `l=4328` returned HTTP 200 but zero teams; `l=English Premier League` returned ten. The existing five verified underscore-form query slugs continue to return ten. The feature reuses those slugs for configured leagues and the verified canonical English league name for non-configured details where participating-club retrieval is offered.

### League directory and details

| Endpoint | Actual result |
|---|---|
| `all_leagues.php` | HTTP 200; `leagues` array of 10 records on the free key. The first records were English Premier League (`4328`), English League Championship (`4329`) and Scottish Premier League (`4330`). This is not a comprehensive global catalogue. |
| `search_all_leagues.php?c=Spain&s=Soccer` | HTTP 200; response envelope key was `countries`, with five returned rows in this probe (including Copa del Rey and Primera División RFEF Group 1). The payload key differs from the endpoint's semantic name. It did not establish complete country coverage and is not used as the app's catalogue source. |
| `lookupleague.php?id=<configured ID>` | HTTP 200 and one matching league record for each of the five verified IDs. Records included `idLeague`, `strLeague`, `strSport`, `strCountry`, `intFormedYear`, `strWebsite`, `strDescriptionEN`, `strCurrentSeason`, `strBadge` and `strLogo` fields. The five tested records populated the selected metadata; a focused Premier League check found no null values in its selected metadata fields, while standings-only fields were absent from the league-details record as expected. Mapper tests cover absent and null optional fields without inventing values. |

Observed details values were: Premier League formed 1992; La Liga 1929; Bundesliga 1963; Serie A 1929; Ligue 1 1932. All five detail responses reported `strCurrentSeason=2026-2027` at verification time and provided logo, English description and website values. Those are observations, not hardcoded presentation data; screens use the response for details and safe-link validation.

### Seasons and standings

| Endpoint/query | Actual result |
|---|---|
| `search_all_seasons.php?id=<configured ID>` | HTTP 200 for all five IDs; each response contained five season objects with `strSeason` identifiers. The free list did not include `idSeason`; observed lists were partial/historical and did not include `2026-2027`, even though league details reported it as `strCurrentSeason`. |
| `lookuptable.php?l=<configured ID>&s=2026-2027` | HTTP 200 for all five IDs; each response contained exactly five rows. Each row included `idTeam`, `strTeam`, `strBadge`, `intRank`, `strSeason`, `intPlayed`, `intWin`, `intDraw`, `intLoss`, `intGoalsFor`, `intGoalsAgainst`, `intGoalDifference` and `intPoints`. Numeric statistics were returned as strings. Each row reported the requested season. |

The Premier League sample included Arsenal at provider rank 1 with 14 played, 9 wins, 4 draws, 1 loss, +10 goal difference and 31 points. Other leagues also returned real rows; no row values are embedded into the app. Results confirm the current season query was available for these five leagues at test time, but the free table cap is five rows and does not provide complete standings. Historical season table availability was not exhaustively tested; an empty result is displayed as unavailable rather than filled in. Season selection uses provider identifiers only: the league-detail `strCurrentSeason` plus up to five records from the capped season endpoint. The app does not infer a season from the calendar year.

### Limits, errors and implementation strategy

- The current official documentation states a 10-record free limit for `all_leagues.php`, five rows for free league standings and five returned season entries (premium limits differ). The app discloses these limits and avoids calling league details for all five entries merely to populate Home.
- No HTTP 429 was observed in this T08 probe set. Do not treat this as proof of unlimited access: the existing shared free key is documented at 30 requests/minute and prior T07 probes did encounter HTTP 429. No intentional burst or quota exhaustion test was performed. The existing RTK Query base-query cooldown remains in effect.
- The UI uses a local, ID-verified five-league catalogue on Home and merges that with the capped `all_leagues.php` free directory only when league search is opened. Results are explicitly described as limited, not a complete football league directory. Country listing was not selected as a source because its observed response was partial and did not establish target-league coverage.
- League details are fetched independently by ID. Seasons and standings requests are deferred until the Standings section is selected; season is included in the RTK Query cache key. Standings preserve provider ranks and row order, reject malformed numeric rows, keep omitted statistics null, deduplicate teams by provider ID, and visibly state that only the provider's limited rows may be available.
- No endpoint behavior beyond the listed probes is claimed. Existing T05 progressive club fetching remains client-side—not server pagination—and lecturer/rubric approval is still outstanding. T07 club search coverage remains limited to one free remote result plus already cached club records.

## T09 — Player and squad endpoint verification — 2026-12-12

Requests were issued by Codex using the locally configured TheSportsDB v1 public test key. The key, full URLs, and player names were not printed or recorded. The selected squad was queried with `lookup_all_players.php?id=133604`; search probes used a player name drawn from that actual squad response, plus a partial prefix, lowercase form, and a guaranteed no-match term.

| Request | HTTP / actual observation |
|---|---|
| `lookup_all_players.php?id=133604` | 200; `player` array contained 10 records. The returned fields included `idPlayer`, `idTeam`, `strPlayer`, `strTeam`, `strSport`, `dateBorn`, `strNationality`, `strPosition`, `strStatus`, `strDescriptionEN`, `strThumb`, `strCutout` and other provider metadata. Nine observed records had `strStatus=Active`; one had `strStatus=Coaching` and position `Assistant Coach`. Squad mapping removes records explicitly marked Coaching and requires matching club ID. This is still a capped/partial response, not a complete roster. |
| `lookup_all_players.php?id=133727` | 200; second sampled club response also contained 10 records; all 10 had `strStatus=Active` and none were marked Coaching in this sample. This does not establish a complete squad. |
| `searchplayers.php?p=<exact name from returned squad>` | 200; one player record. |
| `searchplayers.php?p=<partial prefix from returned squad name>` | 200; one player record. |
| `searchplayers.php?p=<lowercase exact name>` | 200; one player record. |
| `searchplayers.php?p=zzqvnotarealplayerzz` | 200; `player` was JSON `null` (mapped to a valid empty result), not an HTTP error. |
| `lookupplayer.php?id=<ID from exact search result>` | 200; `players` array contained one matching record. Returned keys included identity/team IDs, name, nationality, date of birth, status, position, English biography, height, weight, cutout/thumb artwork, and optional social/profile fields. |
| `lookupplayer.php?id=<ID from second sampled club squad>` | 200; one detail record. The record included date of birth, the shirt-number key, player image artwork and English biography (individual fields may still be null on other records). |

These are a small live sample, not guarantees of search completeness or a response-size contract. The previously documented free `lookup_all_players.php` observation is 10 records and the free tier limit table reports a 10-record cap (premium tiers differ); actual squads can therefore be incomplete. The observed staff item demonstrates that the squad endpoint is not a players-only roster. Player search and detail can also omit nullable information. Application mapping allowlists only ID, name, nationality, birth date, position, current-club ID/name, status/role, HTTPS image, and (for details) English biography/height/weight; other profile/social data is discarded.

The probe set returned no HTTP 429; this does not establish available quota or absence of shared rate limiting. The provider's previously documented shared free-key limit is 30 requests/minute, subject to provider-side enforcement and uncertainty; it was not deliberately exhausted or independently load-tested in T09. All requests use the existing RTK Query `sportsApi` base query and its 429 cooldown.

Search verification here established exact, partial, lowercase and no-match behavior only for the tested responses. It does not resolve the existing T07 one-result/coverage limitations. Search in T09 supplements that provider result solely with matching player rows already present in RTK Query squad cache; it never fetches every club squad to build a catalogue.

### T13 role-classification implementation correction — 2026-12-13

The T09 sample above is the available live-field evidence; no additional API calls were made during T13 because the recorded responses establish `strStatus=Active` and `strStatus=Coaching`, and additional probing was unnecessary. The earlier sentence that “squad mapping removes records explicitly marked Coaching” was true only for that known value and did not describe safe handling of absent or other statuses. It must not be read as proof that all staff roles are identifiable or filtered.

The corrected app classifies only case-insensitive `Active` as a confirmed active player and the observed `Coaching` status as coaching staff. Missing and other/unrecognized status values are retained and presented in a separate “Other or unclassified squad records” section, not as active players. Their cards identify the provider status (or that classification is unknown), and player-favourite controls are limited to confirmed active players. Club-ID filtering, malformed-record rejection, stable provider order, and first-occurrence ID deduplication are preserved. Player details remain ID-addressable and display the provider classification; an unclassified/coaching record is not offered as a player favourite.

This is a conservative interpretation of the observed provider fields, not a guarantee that `Active` means a complete or current roster, nor that every coaching/staff title uses the exact `Coaching` value. Other values remain unclassified rather than guessed. Search can still return provider rows whose status is missing or unfamiliar; the UI labels their status and does not offer them a player-favourite action. The 10-record free squad cap and incomplete player/squad search coverage remain.

## T10 — Match and results endpoints — 2026-12-12

Codex issued actual HTTP requests through the locally configured TheSportsDB v1 public key. The key and full credential-bearing URLs were not printed or recorded. The endpoint paths and observed response collection names were:

| Request | HTTP / observed result |
|---|---|
| eventsnext.php?id=133604 | 200; events contained one event. Event ID, league ID, season, event title, timestamp, date/date-local, time/time-local, home/away names and IDs, home/away badge fields, nullable scores, status and venue fields were present in the sampled object. Both upcoming score fields were null. |
| eventslast.php?id=133604 | 200; results contained one event; the same event identity/team/date/status fields and score fields were present. |
| eventsnextleague.php?id=4328 | 200; events contained one event; upcoming scores were null. |
| eventspastleague.php?id=4328 | 200; events contained one event. The sampled score values were strings (including a valid zero); strStatus was 1H in the subsequent point-in-time probe. This describes only the provider's returned status at request time; the application does not advertise a live-score service. |
| lookupevent.php?id=<event ID returned by the preceding real response> | 200; events contained one record matching the requested event ID. |

The documented free-tier endpoint limit remains one event for each sampled next/previous team or league request (paid tiers have larger limits). These calls confirmed one returned event in the live sample; they do not guarantee that an event is always available, that the event is the only relevant schedule item, or that coverage is complete. The shared free-key rate limit remains documented as 30 requests/minute, but this T10 probe did not independently measure or deliberately exhaust it. Existing 429 cooldown behavior is retained.

The provider returns dateEvent, dateEventLocal, strTime, strTimeLocal, and strTimestamp. This probe found identical local/non-local date and time values for the one inspected event but did not establish a general timezone contract. The app keeps validated date/time strings, prefers the provider's local-named fields when present, labels time as provider time with timezone unspecified, and does not convert to device/UTC time. strStatus is normalized only from explicit known values; an old date alone never marks an event finished. Scores accept safe non-negative integer strings/numbers and preserve zero/null. The card displays a score only when provider status explicitly maps to finished and both scores are present; scheduled/upcoming events show VS, never a fabricated 0-0.

The UI requests only the selected league/mode in Matches, and event requests on Club/League Details are deferred until that section is opened. Home previews request upcoming and recent results only for its displayed league (the selected league, or Premier League when All Leagues is selected). RTK Query shares/caches these requests through the existing sports service and 429 cooldown. Event IDs alone are passed to Match Details; provider IDs are used for team/league navigation only when valid.

Coverage remains incomplete and the free event cap materially limits visible schedules/results. No native pagination or complete/live score coverage is claimed. Rate limits remain shared and uncertain; no deliberate quota exhaustion was attempted. Earlier T05 lecturer/rubric approval uncertainty, T07 one-remote-result search limitation, T08 partial league/standings coverage, T09 squad/player-search coverage and the Expo Router root-detection notice remain applicable; see their task sections above.

