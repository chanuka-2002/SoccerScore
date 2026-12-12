import { createSelector } from '@reduxjs/toolkit';

import { sportsApi } from '../../services/sportsApi';
import type { ClubSummary } from '../../types/football';
import { discoveryLeagues } from '../clubs/leagues';
import type { SearchLeagueFilter } from './searchFilters';

const selectPremierClubs = sportsApi.endpoints.getClubsByLeague.select(discoveryLeagues[0].query);
const selectLaLigaClubs = sportsApi.endpoints.getClubsByLeague.select(discoveryLeagues[1].query);
const selectBundesligaClubs = sportsApi.endpoints.getClubsByLeague.select(
  discoveryLeagues[2].query,
);
const selectSerieAClubs = sportsApi.endpoints.getClubsByLeague.select(discoveryLeagues[3].query);
const selectLigue1Clubs = sportsApi.endpoints.getClubsByLeague.select(discoveryLeagues[4].query);

/** Reads only RTK Query cache; selecting this catalogue never launches a request. */
export const selectCachedClubCatalogue = createSelector(
  [
    selectPremierClubs,
    selectLaLigaClubs,
    selectBundesligaClubs,
    selectSerieAClubs,
    selectLigue1Clubs,
  ],
  (premier, laLiga, bundesliga, serieA, ligue1): ClubSummary[] => {
    const clubs = new Map<string, ClubSummary>();
    for (const list of [premier.data, laLiga.data, bundesliga.data, serieA.data, ligue1.data]) {
      for (const club of list ?? []) if (!clubs.has(club.id)) clubs.set(club.id, club);
    }
    return [...clubs.values()];
  },
);

export const searchLeagueOptions: readonly { label: string; value: SearchLeagueFilter }[] = [
  { label: 'All Leagues', value: 'all' },
  ...discoveryLeagues.map(({ name, query }) => ({ label: name, value: query })),
];
