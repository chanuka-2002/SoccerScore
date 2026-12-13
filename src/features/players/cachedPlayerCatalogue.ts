import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';
import type { PlayerSummary } from './types';

/** Projects only squads already fetched by Club Details; this selector never requests them. */
export const selectCachedPlayerCatalogue = createSelector(
  [(state: RootState) => state.sportsApi.queries],
  (queries): PlayerSummary[] => {
    const byId = new Map<string, PlayerSummary>();
    for (const query of Object.values(queries)) {
      if (!query || query.endpointName !== 'getPlayersByClub' || !Array.isArray(query.data))
        continue;
      for (const player of query.data as PlayerSummary[])
        if (!byId.has(player.id)) byId.set(player.id, player);
    }
    return [...byId.values()];
  },
);

export function mergePlayerResults(
  remote: readonly PlayerSummary[],
  cached: readonly PlayerSummary[],
  query: string,
): PlayerSummary[] {
  const normalized = query.trim().toLocaleLowerCase();
  const byId = new Map<string, PlayerSummary>();
  for (const player of [...remote, ...cached]) {
    if (player.name.toLocaleLowerCase().includes(normalized) && !byId.has(player.id))
      byId.set(player.id, player);
  }
  return [...byId.values()];
}
