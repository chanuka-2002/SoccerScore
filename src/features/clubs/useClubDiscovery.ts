import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { useAppDispatch } from '../../app/hooks';
import { sportsErrorMessage } from '../../services/sportsApi';
import { ProgressiveDiscovery } from './progressiveDiscovery';
import { createLeagueRequester } from './requestLeague';

export function useClubDiscovery(userId: string | undefined) {
  const dispatch = useAppDispatch();
  const session = useMemo(
    () => ({
      userId,
      controller: new ProgressiveDiscovery(createLeagueRequester(dispatch), sportsErrorMessage),
    }),
    [dispatch, userId],
  );
  const controller = session.controller;
  const state = useSyncExternalStore(controller.subscribe, controller.getSnapshot);
  useEffect(() => {
    void controller.start();
    return controller.dispose;
  }, [controller]);
  return { state, controller };
}
