import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { store } from '../../src/app/store';
import { sportsApi } from '../../src/services/sportsApi';
import { createLeagueRequester } from '../../src/features/clubs/requestLeague';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// Exercise the real RTK Query cache and adapter; only the HTTP transport is mocked.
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

const response = (id: string) => ({ data: { teams: [{ idTeam: id, strTeam: `Test ${id}` }] } });
const mockTransport = jest.fn<(args: unknown) => Promise<{ data: unknown }>>();
const request = createLeagueRequester(store.dispatch);
const league = 'English_Premier_League';
beforeEach(() => {
  jest.useFakeTimers();
});
afterEach(() => {
  store.dispatch(sportsApi.util.resetApiState());
  mockTransport.mockReset();
  jest.clearAllTimers();
  jest.useRealTimers();
});

describe('RTK Query discovery adapter', () => {
  it('reuses cached successes and forces a new request on refresh', async () => {
    mockTransport.mockResolvedValueOnce(response('1')).mockResolvedValueOnce(response('2'));
    const signal = new AbortController().signal;
    expect((await request(league, false, signal))[0].id).toBe('1');
    expect((await request(league, false, signal))[0].id).toBe('1');
    expect(mockTransport).toHaveBeenCalledTimes(1);
    expect((await request(league, true, signal))[0].id).toBe('2');
    expect(mockTransport).toHaveBeenCalledTimes(2);
  });
  it('waits for an older same-league request before forced refresh rather than joining it', async () => {
    let finish!: (value: ReturnType<typeof response>) => void;
    mockTransport
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            finish = resolve;
          }),
      )
      .mockResolvedValueOnce(response('2'));
    const signal = new AbortController().signal;
    const old = request(league, false, signal);
    const fresh = request(league, true, signal);
    expect(mockTransport).toHaveBeenCalledTimes(1);
    finish(response('1'));
    await old;
    expect((await fresh)[0].id).toBe('2');
    expect(mockTransport).toHaveBeenCalledTimes(2);
  });
  it('does not launch a queued refresh after its feed is disposed', async () => {
    let finish!: (value: ReturnType<typeof response>) => void;
    mockTransport.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finish = resolve;
        }),
    );
    const old = request(league, false, new AbortController().signal);
    const cancelled = new AbortController();
    const fresh = request(league, true, cancelled.signal);
    cancelled.abort();
    finish(response('1'));
    await old;
    await expect(fresh).rejects.toThrow('cancelled');
    expect(mockTransport).toHaveBeenCalledTimes(1);
  });
});

describe('RTK Query club search endpoint', () => {
  it('normalizes query whitespace, maps the response and reuses a case-insensitive cache key', async () => {
    mockTransport.mockResolvedValueOnce({
      data: {
        teams: [
          {
            idTeam: '133604',
            strTeam: 'Arsenal',
            strSport: 'Soccer',
            strLeague: 'English Premier League',
            idLeague: '4328',
            strCountry: 'England',
          },
        ],
      },
    });
    const first = await store
      .dispatch(sportsApi.endpoints.searchClubs.initiate('  Arsen   '))
      .unwrap();
    const second = await store.dispatch(sportsApi.endpoints.searchClubs.initiate('arsen')).unwrap();
    expect(first.map(({ id, name }) => [id, name])).toEqual([['133604', 'Arsenal']]);
    expect(second).toEqual(first);
    expect(mockTransport).toHaveBeenCalledTimes(1);
    expect(mockTransport.mock.calls[0]?.[0]).toEqual({
      url: 'test-only/searchteams.php',
      params: { t: 'Arsen' },
    });
  });

  it('normalizes a provider null result to an empty successful result', async () => {
    mockTransport.mockResolvedValueOnce({ data: { teams: null } });
    await expect(
      store.dispatch(sportsApi.endpoints.searchClubs.initiate('No Such Club 9981')).unwrap(),
    ).resolves.toEqual([]);
  });

  it('skips short queries without issuing a provider request', async () => {
    await expect(
      store.dispatch(sportsApi.endpoints.searchClubs.initiate(' A ')).unwrap(),
    ).resolves.toEqual([]);
    expect(mockTransport).not.toHaveBeenCalled();
  });
});
