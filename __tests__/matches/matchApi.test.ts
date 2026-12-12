import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { store } from '../../src/app/store';
import { sportsApi } from '../../src/services/sportsApi';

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

describe('RTK Query match endpoints', () => {
  it('uses verified league upcoming/results routes, caches by league and mode, and maps results', async () => {
    mockTransport.mockResolvedValueOnce({
      data: {
        events: [
          {
            idEvent: '9001',
            strHomeTeam: 'A',
            strAwayTeam: 'B',
            strStatus: 'Finished',
            intHomeScore: '0',
            intAwayScore: '1',
          },
        ],
      },
    });
    await expect(
      store
        .dispatch(
          sportsApi.endpoints.getLeagueMatches.initiate({ leagueId: '4328', mode: 'results' }),
        )
        .unwrap(),
    ).resolves.toMatchObject([{ id: '9001', homeScore: 0 }]);
    expect(mockTransport.mock.calls[0]?.[0]).toEqual({
      url: 'test-only/eventspastleague.php',
      params: { id: '4328' },
    });
    mockTransport.mockResolvedValueOnce({ data: { events: [] } });
    await store
      .dispatch(
        sportsApi.endpoints.getLeagueMatches.initiate({ leagueId: '4328', mode: 'upcoming' }),
      )
      .unwrap();
    expect(mockTransport.mock.calls[1]?.[0]).toEqual({
      url: 'test-only/eventsnextleague.php',
      params: { id: '4328' },
    });
  });
  it('uses club event routes and rejects invalid IDs without a request', async () => {
    mockTransport.mockResolvedValueOnce({ data: { events: [] } });
    await store
      .dispatch(sportsApi.endpoints.getClubMatches.initiate({ clubId: '133604', mode: 'upcoming' }))
      .unwrap();
    expect(mockTransport.mock.calls[0]?.[0]).toEqual({
      url: 'test-only/eventsnext.php',
      params: { id: '133604' },
    });
    await expect(
      store
        .dispatch(sportsApi.endpoints.getClubMatches.initiate({ clubId: 'bad', mode: 'results' }))
        .unwrap(),
    ).rejects.toMatchObject({ status: 'CUSTOM_ERROR' });
    expect(mockTransport).toHaveBeenCalledTimes(1);
  });
  it('loads detail independently by event ID', async () => {
    mockTransport.mockResolvedValueOnce({
      data: { events: [{ idEvent: '9001', strVenue: 'Ground' }] },
    });
    await expect(
      store.dispatch(sportsApi.endpoints.getMatchDetails.initiate('9001')).unwrap(),
    ).resolves.toMatchObject({ id: '9001', venue: 'Ground' });
    expect(mockTransport.mock.calls[0]?.[0]).toEqual({
      url: 'test-only/lookupevent.php',
      params: { id: '9001' },
    });
  });
});
