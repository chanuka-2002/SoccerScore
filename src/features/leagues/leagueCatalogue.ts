import { discoveryLeagues } from '../clubs/leagues';
import type { LeagueSummary } from './types';

export const configuredLeagueCatalogue: LeagueSummary[] = discoveryLeagues.map((league) => ({
  id: league.id,
  name: league.name,
  country: league.country,
  sport: 'Soccer',
  logoUrl: null,
}));

/** Keep the five known leagues first, then append distinct records from the capped directory. */
export function mergeLeagueCatalogues(
  directory: readonly LeagueSummary[],
  configured: readonly LeagueSummary[] = configuredLeagueCatalogue,
): LeagueSummary[] {
  const leagues = new Map<string, LeagueSummary>();
  for (const league of configured) leagues.set(league.id, league);
  for (const league of directory) {
    const existing = leagues.get(league.id);
    leagues.set(league.id, existing ? { ...existing, logoUrl: league.logoUrl } : league);
  }
  return [...leagues.values()];
}

export function searchLeagues(leagues: readonly LeagueSummary[], input: string): LeagueSummary[] {
  const query = input.trim().replace(/\s+/g, ' ').toLocaleLowerCase();
  if (!query) return [...leagues];
  return leagues.filter((league) => league.name.toLocaleLowerCase().includes(query));
}
