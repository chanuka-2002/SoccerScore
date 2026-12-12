import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query';

import { appConfig } from '../app/config';
import type { ClubDetails, ClubSummary } from '../types/football';
import type { DiscoveryLeague } from '../features/clubs/leagues';
import { mapClubResponse, mapClubSearchSummaries, mapClubSummaries } from './clubMappers';
import { normalizeSearchText } from '../utils/searchText';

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
    getClubsByLeague: builder.query<ClubSummary[], DiscoveryLeague>({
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
  }),
});

export const { useGetClubsByLeagueQuery, useGetClubDetailsQuery, useSearchClubsQuery } = sportsApi;
