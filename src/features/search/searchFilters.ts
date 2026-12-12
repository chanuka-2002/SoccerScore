import type { ClubSummary } from '../../types/football';
import { normalizeSearchText, searchTextMatches } from '../../utils/searchText';
import type { DiscoveryLeague } from '../clubs/leagues';

export type SearchLeagueFilter = 'all' | DiscoveryLeague;
export type SearchSortOrder = 'name-asc' | 'name-desc';
export interface SearchFilters {
  country: string | null;
  league: SearchLeagueFilter;
  sort: SearchSortOrder;
}

export const initialSearchFilters: SearchFilters = {
  country: null,
  league: 'all',
  sort: 'name-asc',
};

export function resetSearchFilters(): SearchFilters {
  return { ...initialSearchFilters };
}

const providerLeagueAliases: Record<DiscoveryLeague, readonly string[]> = {
  English_Premier_League: ['English Premier League', 'Premier League'],
  Spanish_La_Liga: ['Spanish La Liga', 'La Liga'],
  German_Bundesliga: ['German Bundesliga', 'Bundesliga'],
  Italian_Serie_A: ['Italian Serie A', 'Serie A'],
  French_Ligue_1: ['French Ligue 1', 'Ligue 1'],
};

function normalized(value: string): string {
  return normalizeSearchText(value).toLocaleLowerCase();
}

function matchesLeague(value: string | null, league: SearchLeagueFilter): boolean {
  return (
    league === 'all' ||
    (!!value &&
      providerLeagueAliases[league].some((alias) => normalized(alias) === normalized(value)))
  );
}

/**
 * Remote free search (one result per request) is augmented by clubs already cached from Home.
 * `debouncedQuery` guards against displaying a prior query's RTK Query result during debounce.
 */
export function mergeClubSearchResults(
  inputQuery: string,
  debouncedQuery: string,
  remoteResults: readonly ClubSummary[],
  cachedCatalogue: readonly ClubSummary[],
  minRemoteLength = 2,
): ClubSummary[] {
  const query = normalizeSearchText(inputQuery);
  const debounced = normalizeSearchText(debouncedQuery);
  const allowRemote =
    query.length >= minRemoteLength && normalized(query) === normalized(debounced);
  const unique = new Map<string, ClubSummary>();
  for (const club of allowRemote ? remoteResults : []) {
    if ((!query || searchTextMatches(club.name, query)) && !unique.has(club.id)) {
      unique.set(club.id, club);
    }
  }
  for (const club of cachedCatalogue) {
    if ((!query || searchTextMatches(club.name, query)) && !unique.has(club.id)) {
      unique.set(club.id, club);
    }
  }
  return [...unique.values()];
}

export function availableCountries(clubs: readonly ClubSummary[]): string[] {
  const countries = new Map<string, string>();
  for (const club of clubs) {
    const country = club.country?.trim();
    if (country && !countries.has(normalized(country))) countries.set(normalized(country), country);
  }
  return [...countries.values()].sort((a, b) =>
    a.localeCompare(b, undefined, { sensitivity: 'base' }),
  );
}

export function filterAndSortClubs(
  clubs: readonly ClubSummary[],
  filters: SearchFilters,
): ClubSummary[] {
  return clubs
    .map((club, index) => ({ club, index }))
    .filter(({ club }) => {
      const countryMatches =
        filters.country === null ||
        (!!club.country && normalized(club.country) === normalized(filters.country));
      return countryMatches && matchesLeague(club.league?.name ?? null, filters.league);
    })
    .sort((left, right) => {
      const compared = left.club.name.localeCompare(right.club.name, undefined, {
        sensitivity: 'base',
      });
      return (filters.sort === 'name-asc' ? compared : -compared) || left.index - right.index;
    })
    .map(({ club }) => club);
}
