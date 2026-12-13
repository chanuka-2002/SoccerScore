import type { AppDispatch } from '../../app/store';
import { sportsApi } from '../../services/sportsApi';
import type { LeagueRequester } from './progressiveDiscovery';

/** Force-refresh must not join a pre-refresh request for the same cache key. */
export function createLeagueRequester(dispatch: AppDispatch): LeagueRequester {
  return async (league, force, signal) => {
    const running = dispatch(sportsApi.util.getRunningQueryThunk('getClubsByLeague', league));
    if (running) await running;
    if (signal.aborted) throw new Error('Discovery request cancelled');
    const task = dispatch(
      sportsApi.endpoints.getClubsByLeague.initiate(league, {
        subscribe: false,
        forceRefetch: force,
      }),
    );
    const abort = () => task.abort();
    signal.addEventListener('abort', abort, { once: true });
    try {
      return await task.unwrap();
    } finally {
      signal.removeEventListener('abort', abort);
      task.unsubscribe();
    }
  };
}
