import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { store } from '../../src/app/store';
import { sportsApi } from '../../src/services/sportsApi';
import { selectCachedConfiguredLeagues } from '../../src/features/leagues/cachedLeagueCatalogue';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('@reduxjs/toolkit/query/react', () => {
  const actual = jest.requireActual<typeof import('@reduxjs/toolkit/query/react')>(
    '@reduxjs/toolkit/query/react',
  );
  return { ...actual, fetchBaseQuery: () => (args: unknown) => mockTransport(args) };
});
jest.mock('../../src/app/config', () => ({
  appConfig: {
    apis: {
      dummyJsonBaseUrl: 'https://example.com',
      theSportsDbBaseUrl: 'https://example.com',
      theSportsDbApiKey: 'test-only',
    },
  },
}));

const mockTransport = jest.fn<(args: unknown) => Promise<{ data: unknown }>>();
beforeEach(() => {
  jest.useFakeTimers();
});
afterEach(() => {
  store.dispatch(sportsApi.util.resetApiState());
  mockTransport.mockReset();
  jest.clearAllTimers();
  jest.useRealTimers();
});

describe('RTK Query league endpoints', () => {
  it('reads Home league metadata from cache without issuing five details requests', () => {
    expect(
      selectCachedConfiguredLeagues(store.getState()).map(({ id, logoUrl }) => [id, logoUrl]),
    ).toEqual([
      ['4328', null],
      ['4335', null],
      ['4331', null],
      ['4332', null],
      ['4334', null],
    ]);
    expect(mockTransport).not.toHaveBeenCalled();
  });

  it('loads and caches only validated soccer records from the capped directory', async () => {
    mockTransport.mockResolvedValueOnce({
      data: {
        leagues: [
          { idLeague: '4328', strLeague: 'English Premier League', strSport: 'Soccer' },
          { idLeague: '2', strLeague: 'Other Sport', strSport: 'Tennis' },
        ],
      },
    });
    const first = await store.dispatch(sportsApi.endpoints.getLeagueDirectory.initiate()).unwrap();
    const second = await store.dispatch(sportsApi.endpoints.getLeagueDirectory.initiate()).unwrap();
    expect(first.map(({ id }) => id)).toEqual(['4328']);
    expect(second).toEqual(first);
    expect(mockTransport).toHaveBeenCalledTimes(1);
    expect(mockTransport.mock.calls[0]?.[0]).toEqual({ url: 'test-only/all_leagues.php' });
  });

  it('validates ID-only league details and refuses malformed IDs without a request', async () => {
    mockTransport.mockResolvedValueOnce({
      data: {
        leagues: [
          {
            idLeague: '4328',
            strLeague: 'English Premier League',
            strCountry: 'England',
            strSport: 'Soccer',
            intFormedYear: '1992',
            strCurrentSeason: '2026-2027',
          },
        ],
      },
    });
    await expect(
      store.dispatch(sportsApi.endpoints.getLeagueDetails.initiate('4328')).unwrap(),
    ).resolves.toMatchObject({ id: '4328', formedYear: 1992, currentSeason: '2026-2027' });
    await expect(
      store.dispatch(sportsApi.endpoints.getLeagueDetails.initiate('../4328')).unwrap(),
    ).rejects.toBeDefined();
    expect(mockTransport).toHaveBeenCalledTimes(1);
  });

  it('maps season identifiers and sends selected standings seasons as query parameters', async () => {
    mockTransport
      .mockResolvedValueOnce({ data: { seasons: [{ strSeason: '2026-2027' }] } })
      .mockResolvedValueOnce({
        data: {
          table: [
            {
              idTeam: '133604',
              strTeam: 'Arsenal',
              intRank: '1',
              intPlayed: '14',
              intPoints: '31',
              strSeason: '2026-2027',
            },
          ],
        },
      });
    await expect(
      store.dispatch(sportsApi.endpoints.getLeagueSeasons.initiate('4328')).unwrap(),
    ).resolves.toEqual([{ season: '2026-2027' }]);
    await expect(
      store
        .dispatch(
          sportsApi.endpoints.getLeagueStandings.initiate({
            leagueId: '4328',
            season: '2026-2027',
          }),
        )
        .unwrap(),
    ).resolves.toMatchObject([{ clubId: '133604', rank: 1, points: 31 }]);
    expect(mockTransport.mock.calls.map(([args]) => args)).toEqual([
      { url: 'test-only/search_all_seasons.php', params: { id: '4328' } },
      {
        url: 'test-only/lookuptable.php',
        params: { l: '4328', s: '2026-2027' },
      },
    ]);
  });

  it('reuses the existing club endpoint with a canonical provider league name', async () => {
    mockTransport.mockResolvedValueOnce({
      data: { teams: [{ idTeam: '133604', strTeam: 'Arsenal', strSport: 'Soccer' }] },
    });
    await expect(
      store
        .dispatch(sportsApi.endpoints.getClubsByLeague.initiate('English Premier League'))
        .unwrap(),
    ).resolves.toMatchObject([{ id: '133604', name: 'Arsenal' }]);
    expect(mockTransport.mock.calls[0]?.[0]).toEqual({
      url: 'test-only/search_all_teams.php',
      params: { l: 'English Premier League' },
    });
  });
});
