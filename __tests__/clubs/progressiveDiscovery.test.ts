import { describe, expect, it, jest } from '@jest/globals';
import {
  ProgressiveDiscovery,
  appendUniqueClubs,
  type LeagueRequester,
} from '../../src/features/clubs/progressiveDiscovery';
import { discoveryLeagues } from '../../src/features/clubs/leagues';
import type { ClubSummary } from '../../src/types/football';
import { mapClubSummaries } from '../../src/services/clubMappers';

const leagues = discoveryLeagues.map((league) => league.query);
const club = (id: string): ClubSummary => ({
  id,
  name: `Test ${id}`,
  badgeUrl: null,
  league: null,
  country: null,
});
function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}
function setup() {
  const request = jest.fn<LeagueRequester>();
  request.mockResolvedValue([club('1')]);
  const controller = new ProgressiveDiscovery(request, () => 'Request failed');
  return { request, controller };
}
describe('progressive discovery controller', () => {
  it('initially requests only Premier League, without forcing cached success', async () => {
    const { request, controller } = setup();
    await controller.start();
    expect(request).toHaveBeenCalledTimes(1);
    expect(request).toHaveBeenCalledWith(leagues[0], false, expect.anything());
    expect(controller.getSnapshot().loadedLeagues).toEqual([leagues[0]]);
    expect(controller.getSnapshot().nextLeagueIndex).toBe(1);
  });
  it('appends the next league in order and preserves existing object references', async () => {
    const { request, controller } = setup();
    const first = club('1');
    request.mockResolvedValueOnce([first]).mockResolvedValueOnce([club('2')]);
    await controller.start();
    await controller.loadMore();
    expect(request.mock.calls.map(([league]) => league)).toEqual(leagues.slice(0, 2));
    expect(controller.getSnapshot().clubs.map(({ id }) => id)).toEqual(['1', '2']);
    expect(controller.getSnapshot().clubs[0]).toBe(first);
  });
  it('deduplicates overlapping pages without reordering or replacing earlier clubs', () => {
    const first = club('1');
    const result = appendUniqueClubs(
      [first, club('2')],
      [club('2'), club('3'), club('1'), club('3')],
    );
    expect(result.map(({ id }) => id)).toEqual(['1', '2', '3']);
    expect(result[0]).toBe(first);
  });
  it('ignores mount/layout end events and consumes only one scroll permission', async () => {
    const { request, controller } = setup();
    await controller.start();
    await controller.onEndReached();
    expect(request).toHaveBeenCalledTimes(1);
    controller.allowScrollLoad();
    await controller.onEndReached();
    await controller.onEndReached();
    expect(request).toHaveBeenCalledTimes(2);
  });
  it('blocks duplicate next-league calls synchronously while pending', async () => {
    const { request, controller } = setup();
    await controller.start();
    const page = deferred<readonly ClubSummary[]>();
    request.mockReturnValueOnce(page.promise);
    const pending = controller.loadMore();
    expect(controller.getSnapshot().phase).toBe('more');
    await controller.loadMore();
    controller.allowScrollLoad();
    await controller.onEndReached();
    expect(request).toHaveBeenCalledTimes(2);
    expect(controller.getSnapshot().nextLeagueIndex).toBe(1);
    page.resolve([club('2')]);
    await pending;
    expect(controller.getSnapshot().nextLeagueIndex).toBe(2);
    await controller.onEndReached();
    expect(request).toHaveBeenCalledTimes(2);
  });
  it('preserves clubs after failure and retries the exact failed league', async () => {
    const { request, controller } = setup();
    await controller.start();
    request.mockRejectedValueOnce({ status: 429 });
    await controller.loadMore();
    expect(controller.getSnapshot()).toMatchObject({
      nextLeagueIndex: 1,
      failedLeague: leagues[1],
      phase: 'idle',
    });
    expect(controller.getSnapshot().clubs.map(({ id }) => id)).toEqual(['1']);
    await controller.loadMore();
    expect(request).toHaveBeenCalledTimes(2);
    request.mockResolvedValueOnce([club('1'), club('2')]);
    await controller.retry();
    expect(request.mock.calls[2][0]).toBe(leagues[1]);
    expect(controller.getSnapshot().clubs.map(({ id }) => id)).toEqual(['1', '2']);
    expect(controller.getSnapshot().failedLeague).toBeNull();
  });
  it('retries initial failure without advancing the sequence', async () => {
    const { request, controller } = setup();
    request.mockRejectedValueOnce(new Error('offline'));
    await controller.start();
    expect(controller.getSnapshot().nextLeagueIndex).toBe(0);
    await controller.loadMore();
    expect(request).toHaveBeenCalledTimes(1);
    await controller.retry();
    expect(request.mock.calls[1][0]).toBe(leagues[0]);
  });
  it('refresh clears progress and forces the first league again', async () => {
    const { request, controller } = setup();
    await controller.start();
    await controller.loadMore();
    const fresh = deferred<readonly ClubSummary[]>();
    request.mockReturnValueOnce(fresh.promise);
    const pending = controller.refresh();
    expect(controller.getSnapshot()).toMatchObject({
      clubs: [],
      loadedLeagues: [],
      nextLeagueIndex: 0,
      phase: 'refresh',
      error: null,
      failedLeague: null,
      exhausted: false,
    });
    expect(request.mock.calls[2].slice(0, 2)).toEqual([leagues[0], true]);
    await controller.refresh();
    await controller.loadMore();
    expect(request).toHaveBeenCalledTimes(3);
    fresh.resolve([club('7')]);
    await pending;
    expect(controller.getSnapshot().clubs.map(({ id }) => id)).toEqual(['7']);
    expect(controller.getSnapshot().nextLeagueIndex).toBe(1);
  });
  it('keeps refresh forced when retrying a failed refresh', async () => {
    const { request, controller } = setup();
    await controller.start();
    request.mockRejectedValueOnce(new Error('offline'));
    await controller.refresh();
    await controller.retry();
    expect(request.mock.calls[2].slice(0, 2)).toEqual([leagues[0], true]);
  });
  it('ignores a stale success after refresh even if transport ignores cancellation', async () => {
    const { request, controller } = setup();
    await controller.start();
    const old = deferred<readonly ClubSummary[]>();
    request.mockReturnValueOnce(old.promise);
    const pending = controller.loadMore();
    request.mockResolvedValueOnce([club('8')]);
    await controller.refresh();
    expect(request.mock.calls[1][2].aborted).toBe(true);
    old.resolve([club('9')]);
    await pending;
    expect(controller.getSnapshot().clubs.map(({ id }) => id)).toEqual(['8']);
    expect(controller.getSnapshot().nextLeagueIndex).toBe(1);
  });
  it('ignores stale errors after changing league and does not append other leagues', async () => {
    const { request, controller } = setup();
    const old = deferred<readonly ClubSummary[]>();
    request.mockReturnValueOnce(old.promise);
    const pending = controller.start();
    request.mockResolvedValueOnce([club('5')]);
    await controller.select(leagues[3]);
    old.reject(new Error('old failure'));
    await pending;
    expect(controller.getSnapshot()).toMatchObject({
      selection: leagues[3],
      error: null,
      exhausted: true,
    });
    expect(controller.getSnapshot().clubs.map(({ id }) => id)).toEqual(['5']);
    await controller.loadMore();
    expect(request).toHaveBeenCalledTimes(2);
  });
  it('refreshes only the selected league and restarts All Leagues consistently', async () => {
    const { request, controller } = setup();
    await controller.start();
    await controller.select(leagues[4]);
    await controller.refresh();
    expect(request.mock.calls[2].slice(0, 2)).toEqual([leagues[4], true]);
    await controller.select('all');
    expect(request.mock.calls[3].slice(0, 2)).toEqual([leagues[0], false]);
    expect(controller.getSnapshot().loadedLeagues).toEqual([leagues[0]]);
  });
  it('stops after all configured leagues, regardless of response counts', async () => {
    const { request, controller } = setup();
    await controller.start();
    for (let i = 1; i < leagues.length; i++) await controller.loadMore();
    expect(request.mock.calls.map(([league]) => league)).toEqual(leagues);
    expect(controller.getSnapshot().exhausted).toBe(true);
    await controller.loadMore();
    await controller.retry();
    expect(request).toHaveBeenCalledTimes(leagues.length);
  });
  it('advances once for an empty response without requesting the next automatically', async () => {
    const { request, controller } = setup();
    request.mockResolvedValue([]);
    await controller.start();
    expect(request).toHaveBeenCalledTimes(1);
    expect(controller.getSnapshot()).toMatchObject({
      nextLeagueIndex: 1,
      lastAddedCount: 0,
      exhausted: false,
    });
    await controller.onEndReached();
    expect(request).toHaveBeenCalledTimes(1);
    await controller.loadMore();
    expect(request).toHaveBeenCalledTimes(2);
  });
  it('treats mapper-rejected malformed data as a failed page, not progress', async () => {
    const { request, controller } = setup();
    await controller.start();
    request.mockImplementationOnce(async () => mapClubSummaries({ teams: 'malformed' }));
    await controller.loadMore();
    expect(controller.getSnapshot()).toMatchObject({
      nextLeagueIndex: 1,
      failedLeague: leagues[1],
    });
  });
  it('cancels on unmount and ignores late results or further load requests', async () => {
    const { request, controller } = setup();
    const late = deferred<readonly ClubSummary[]>();
    request.mockReturnValueOnce(late.promise);
    const pending = controller.start();
    controller.dispose();
    expect(request.mock.calls[0][2].aborted).toBe(true);
    late.resolve([club('1')]);
    await pending;
    await controller.loadMore();
    expect(controller.getSnapshot().clubs).toEqual([]);
    expect(request).toHaveBeenCalledTimes(1);
  });
});
