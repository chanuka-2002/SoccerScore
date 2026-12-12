import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query';

import { appConfig } from '../app/config';
import type { ClubDetails, ClubSummary } from '../types/football';
import { mapClubResponse, mapClubSearchSummaries, mapClubSummaries } from './clubMappers';
import { normalizeSearchText } from '../utils/searchText';
import type {
  LeagueDetails,
  LeagueSeason,
  LeagueStanding,
  LeagueSummary,
} from '../features/leagues/types';
import {
  mapLeagueDetailsResponse,
  mapLeagueDirectoryResponse,
  mapLeagueSeasonsResponse,
  mapLeagueStandingsResponse,
} from '../features/leagues/leagueMappers';
import type { PlayerDetails, PlayerSummary } from '../features/players/types';
import { mapPlayerDetails, mapPlayerSummaries } from '../features/players/playerMappers';
import type { MatchDetails, MatchMode, MatchSummary } from '../features/matches/types';
import { mapMatchDetails, mapMatchSummaries } from '../features/matches/matchMappers';

export interface LeagueStandingsQuery {
  leagueId: string;
  season: string;
}

export interface ClubMatchesQuery {
  clubId: string;
  mode: MatchMode;
}
export interface LeagueMatchesQuery {
  leagueId: string;
  mode: MatchMode;
}

function validProviderId(value: string): boolean {
  return /^\d+$/.test(value);
}

const request = fetchBaseQuery({ baseUrl: appConfig.apis.theSportsDbBaseUrl, timeout: 15000 });
let retryAfter = 0;
const baseQuery: BaseQueryFn<FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  options,
) => {
  const key = appConfig.apis.theSportsDbApiKey;
  if (!key)
    return {
      error: {
        status: 'CUSTOM_ERROR',
        error: 'Football data is unavailable: the public API configuration is missing.',
      },
    };
  if (Date.now() < retryAfter) return { error: { status: 429, data: null } };
  const result = await request(
    { ...args, url: `${encodeURIComponent(key)}/${args.url}` },
    api,
    options,
  );
  const status =
    result.error?.status === 'PARSING_ERROR' ? result.error.originalStatus : result.error?.status;
  if (status === 429) {
    const header = result.meta?.response?.headers.get('Retry-After');
    const seconds = header ? Number(header) : NaN;
    const until = header && !Number.isFinite(seconds) ? Date.parse(header) : NaN;
    retryAfter = Number.isFinite(seconds)
      ? Date.now() + Math.max(1, seconds) * 1000
      : Number.isFinite(until)
        ? Math.max(Date.now() + 1000, until)
        : Date.now() + 60000;
  }
  // Exclude raw error bodies and request metadata (which contains the key URL).
  if (result.error) {
    return typeof status === 'number'
      ? { error: { status, data: null } }
      : { error: { status: 'CUSTOM_ERROR', error: sportsErrorMessage(result.error) } };
  }
  return { data: result.data };
};

export function sportsErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'status' in error) {
    if (error.status === 429)
      return 'The football provider is busy (request limit reached). Please wait before trying again.';
    if (error.status === 'FETCH_ERROR' || error.status === 'TIMEOUT_ERROR')
      return 'Unable to reach football data. Check your connection and try again.';
    if (error.status === 'CUSTOM_ERROR' && 'error' in error && typeof error.error === 'string')
      return error.error;
    if (error.status === 401 || error.status === 403)
      return 'Football data access is unavailable. Check the public API configuration.';
  }
  return 'Football data could not be loaded. Please try again.';
}

export const sportsApi = createApi({
  reducerPath: 'sportsApi',
  baseQuery,
  keepUnusedDataFor: 300,
  endpoints: (builder) => ({
    getLeagueDirectory: builder.query<LeagueSummary[], void>({
      async queryFn(_arg, _api, _options, fetch) {
        const result = await fetch({ url: 'all_leagues.php' });
        if (result.error) return { error: result.error };
        try {
          return { data: mapLeagueDirectoryResponse(result.data) };
        } catch {
          return {
            error: {
              status: 'CUSTOM_ERROR',
              error: 'The football provider returned an unusable league directory.',
            },
          };
        }
      },
    }),
    getLeagueDetails: builder.query<LeagueDetails | null, string>({
      async queryFn(id, _api, _options, fetch) {
        if (!/^\d+$/.test(id))
          return { error: { status: 'CUSTOM_ERROR', error: 'This league ID is invalid.' } };
        const result = await fetch({ url: 'lookupleague.php', params: { id } });
        if (result.error) return { error: result.error };
        try {
          return { data: mapLeagueDetailsResponse(result.data, id) };
        } catch {
          return {
            error: {
              status: 'CUSTOM_ERROR',
              error: 'The football provider returned unusable league details.',
            },
          };
        }
      },
    }),
    getLeagueSeasons: builder.query<LeagueSeason[], string>({
      async queryFn(id, _api, _options, fetch) {
        if (!/^\d+$/.test(id))
          return { error: { status: 'CUSTOM_ERROR', error: 'This league ID is invalid.' } };
        const result = await fetch({ url: 'search_all_seasons.php', params: { id } });
        if (result.error) return { error: result.error };
        try {
          return { data: mapLeagueSeasonsResponse(result.data) };
        } catch {
          return {
            error: { status: 'CUSTOM_ERROR', error: 'The provider returned invalid season data.' },
          };
        }
      },
    }),
    getLeagueStandings: builder.query<LeagueStanding[], LeagueStandingsQuery>({
      async queryFn({ leagueId, season }, _api, _options, fetch) {
        if (!/^\d+$/.test(leagueId) || !season.trim())
          return {
            error: { status: 'CUSTOM_ERROR', error: 'The league or season selection is invalid.' },
          };
        const result = await fetch({
          url: 'lookuptable.php',
          params: { l: leagueId, s: season },
        });
        if (result.error) return { error: result.error };
        try {
          return { data: mapLeagueStandingsResponse(result.data) };
        } catch {
          return {
            error: { status: 'CUSTOM_ERROR', error: 'The provider returned invalid standings.' },
          };
        }
      },
    }),
    getClubsByLeague: builder.query<ClubSummary[], string>({
      async queryFn(league, _api, _options, fetch) {
        const result = await fetch({ url: 'search_all_teams.php', params: { l: league } });
        if (result.error) return { error: result.error };
        try {
          return { data: mapClubSummaries(result.data) };
        } catch {
          return {
            error: {
              status: 'CUSTOM_ERROR',
              error: 'The football provider returned unusable club data. Please try again.',
            },
          };
        }
      },
    }),
    getClubDetails: builder.query<ClubDetails | null, string>({
      async queryFn(id, _api, _options, fetch) {
        if (!/^\d+$/.test(id))
          return { error: { status: 'CUSTOM_ERROR', error: 'This club ID is invalid.' } };
        const result = await fetch({ url: 'lookupteam.php', params: { id } });
        if (result.error) return { error: result.error };
        try {
          return { data: mapClubResponse(result.data).find((club) => club.id === id) ?? null };
        } catch {
          return {
            error: {
              status: 'CUSTOM_ERROR',
              error: 'The football provider returned unusable club details. Please try again.',
            },
          };
        }
      },
    }),
    searchClubs: builder.query<ClubSummary[], string>({
      serializeQueryArgs: ({ queryArgs }) => normalizeSearchText(queryArgs).toLocaleLowerCase(),
      async queryFn(rawQuery, _api, _options, fetch) {
        const query = normalizeSearchText(rawQuery);
        if (query.length < 2) return { data: [] };
        const result = await fetch({ url: 'searchteams.php', params: { t: query } });
        if (result.error) return { error: result.error };
        try {
          return { data: mapClubSearchSummaries(result.data) };
        } catch {
          return {
            error: {
              status: 'CUSTOM_ERROR',
              error: 'The football provider returned an invalid club search response.',
            },
          };
        }
      },
    }),
    getPlayersByClub: builder.query<PlayerSummary[], string>({
      async queryFn(clubId, _api, _options, fetch) {
        if (!/^\d+$/.test(clubId))
          return { error: { status: 'CUSTOM_ERROR', error: 'This club ID is invalid.' } };
        const result = await fetch({ url: 'lookup_all_players.php', params: { id: clubId } });
        if (result.error) return { error: result.error };
        try {
          return {
            data: mapPlayerSummaries(result.data).filter(
              (player) =>
                player.currentClub?.id === clubId && player.role?.toLowerCase() !== 'coaching',
            ),
          };
        } catch {
          return {
            error: { status: 'CUSTOM_ERROR', error: 'The provider returned invalid squad data.' },
          };
        }
      },
    }),
    searchPlayers: builder.query<PlayerSummary[], string>({
      serializeQueryArgs: ({ queryArgs }) => normalizeSearchText(queryArgs).toLocaleLowerCase(),
      async queryFn(rawQuery, _api, _options, fetch) {
        const query = normalizeSearchText(rawQuery);
        if (query.length < 2) return { data: [] };
        const result = await fetch({ url: 'searchplayers.php', params: { p: query } });
        if (result.error) return { error: result.error };
        try {
          return {
            data: mapPlayerSummaries(result.data).filter(
              (player) => player.role?.toLowerCase() !== 'coaching',
            ),
          };
        } catch {
          return {
            error: {
              status: 'CUSTOM_ERROR',
              error: 'The provider returned invalid player search data.',
            },
          };
        }
      },
    }),
    getPlayerDetails: builder.query<PlayerDetails | null, string>({
      async queryFn(playerId, _api, _options, fetch) {
        if (!/^\d+$/.test(playerId))
          return { error: { status: 'CUSTOM_ERROR', error: 'This player ID is invalid.' } };
        const result = await fetch({ url: 'lookupplayer.php', params: { id: playerId } });
        if (result.error) return { error: result.error };
        try {
          return { data: mapPlayerDetails(result.data, playerId) };
        } catch {
          return {
            error: {
              status: 'CUSTOM_ERROR',
              error: 'The provider returned invalid player details.',
            },
          };
        }
      },
    }),
    getClubMatches: builder.query<MatchSummary[], ClubMatchesQuery>({
      async queryFn({ clubId, mode }, _api, _options, fetch) {
        if (!validProviderId(clubId))
          return { error: { status: 'CUSTOM_ERROR', error: 'This club ID is invalid.' } };
        const result = await fetch({
          url: mode === 'upcoming' ? 'eventsnext.php' : 'eventslast.php',
          params: { id: clubId },
        });
        if (result.error) return { error: result.error };
        try {
          return { data: mapMatchSummaries(result.data) };
        } catch {
          return {
            error: { status: 'CUSTOM_ERROR', error: 'The provider returned unusable match data.' },
          };
        }
      },
    }),
    getLeagueMatches: builder.query<MatchSummary[], LeagueMatchesQuery>({
      async queryFn({ leagueId, mode }, _api, _options, fetch) {
        if (!validProviderId(leagueId))
          return { error: { status: 'CUSTOM_ERROR', error: 'This league ID is invalid.' } };
        const result = await fetch({
          url: mode === 'upcoming' ? 'eventsnextleague.php' : 'eventspastleague.php',
          params: { id: leagueId },
        });
        if (result.error) return { error: result.error };
        try {
          return { data: mapMatchSummaries(result.data) };
        } catch {
          return {
            error: { status: 'CUSTOM_ERROR', error: 'The provider returned unusable match data.' },
          };
        }
      },
    }),
    getMatchDetails: builder.query<MatchDetails | null, string>({
      async queryFn(eventId, _api, _options, fetch) {
        if (!validProviderId(eventId))
          return { error: { status: 'CUSTOM_ERROR', error: 'This event ID is invalid.' } };
        const result = await fetch({ url: 'lookupevent.php', params: { id: eventId } });
        if (result.error) return { error: result.error };
        try {
          return { data: mapMatchDetails(result.data, eventId) };
        } catch {
          return {
            error: {
              status: 'CUSTOM_ERROR',
              error: 'The provider returned unusable match details.',
            },
          };
        }
      },
    }),
  }),
});

export const {
  useGetLeagueDirectoryQuery,
  useGetLeagueDetailsQuery,
  useGetLeagueSeasonsQuery,
  useGetLeagueStandingsQuery,
  useGetClubsByLeagueQuery,
  useGetClubDetailsQuery,
  useSearchClubsQuery,
  useGetPlayersByClubQuery,
  useSearchPlayersQuery,
  useGetPlayerDetailsQuery,
  useGetClubMatchesQuery,
  useGetLeagueMatchesQuery,
  useGetMatchDetailsQuery,
} = sportsApi;
