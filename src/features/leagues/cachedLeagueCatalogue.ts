import { createSelector } from '@reduxjs/toolkit';
import { sportsApi } from '../../services/sportsApi';
import { discoveryLeagues } from '../clubs/leagues';
import { configuredLeagueCatalogue } from './leagueCatalogue';
import type { LeagueDetails, LeagueSummary } from './types';

const selectPremier = sportsApi.endpoints.getLeagueDetails.select(discoveryLeagues[0].id);
const selectLaLiga = sportsApi.endpoints.getLeagueDetails.select(discoveryLeagues[1].id);
const selectBundesliga = sportsApi.endpoints.getLeagueDetails.select(discoveryLeagues[2].id);
const selectSerieA = sportsApi.endpoints.getLeagueDetails.select(discoveryLeagues[3].id);
const selectLigue1 = sportsApi.endpoints.getLeagueDetails.select(discoveryLeagues[4].id);

/** Reads RTK Query cache only; it never triggers detail requests for the Home cards. */
export const selectCachedConfiguredLeagues = createSelector(
  [selectPremier, selectLaLiga, selectBundesliga, selectSerieA, selectLigue1],
  (...results): LeagueSummary[] => {
    const details = new Map<string, LeagueDetails>();
    for (const result of results) {
      const league = result.data;
      if (league) details.set(league.id, league);
    }
    return configuredLeagueCatalogue.map((configured) => {
      const cached = details.get(configured.id);
      return {
        ...configured,
        country: cached?.country ?? configured.country,
        logoUrl: cached?.logoUrl ?? null,
      };
    });
  },
);
