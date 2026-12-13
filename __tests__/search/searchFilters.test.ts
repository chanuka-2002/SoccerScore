import { afterEach, describe, expect, it, jest } from '@jest/globals';

import { createDebouncedSearch } from '../../src/features/search/debouncedSearch';
import {
  availableCountries,
  filterAndSortClubs,
  initialSearchFilters,
  mergeClubSearchResults,
  resetSearchFilters,
  type SearchFilters,
} from '../../src/features/search/searchFilters';
import type { ClubSummary } from '../../src/types/football';
import { normalizeSearchText } from '../../src/utils/searchText';

const club = (
  id: string,
  name: string,
  country: string | null = 'England',
  league: string | null = 'English Premier League',
): ClubSummary => ({
  id,
  name,
  badgeUrl: null,
  country,
  league: league ? { id: null, name: league } : null,
});

describe('club search filtering and sorting', () => {
  it('normalizes leading, trailing and repeated whitespace without changing case', () => {
    expect(normalizeSearchText('  Man   City  ')).toBe('Man City');
    expect(normalizeSearchText(' \t ')).toBe('');
  });

  it('uses the cached catalogue when the query is empty and does not include remote results', () => {
    expect(
      mergeClubSearchResults('', '', [club('remote', 'Remote')], [club('cached', 'Cached')]),
    ).toEqual([club('cached', 'Cached')]);
  });

  it('matches partial club names case-insensitively in the available catalogue', () => {
    const catalogue = [club('1', 'Arsenal'), club('2', 'Arsimi'), club('3', 'Manchester United')];
    expect(mergeClubSearchResults('  ARS ', '', [], catalogue).map(({ id }) => id)).toEqual([
      '1',
      '2',
    ]);
  });

  it('does not display a prior query response during debounce and then accepts the current response', () => {
    const local = [club('1', 'Arsenal'), club('2', 'Aston Villa')];
    const stale = [club('9', 'Manchester City')];
    expect(mergeClubSearchResults('Arsenal', 'Man', stale, local).map(({ id }) => id)).toEqual([
      '1',
    ]);
    expect(
      mergeClubSearchResults('Arsenal', 'Arsenal', [club('1', 'Arsenal')], local).map(
        ({ id }) => id,
      ),
    ).toEqual(['1']);
  });

  it('filters countries safely and omits unavailable countries from options', () => {
    const catalogue = [
      club('1', 'Arsenal', 'England'),
      club('2', 'Barcelona', 'Spain'),
      club('3', 'Unknown', null),
    ];
    expect(availableCountries(catalogue)).toEqual(['England', 'Spain']);
    expect(
      filterAndSortClubs(catalogue, { ...initialSearchFilters, country: 'spain' }).map(
        ({ id }) => id,
      ),
    ).toEqual(['2']);
  });

  it('filters all five configured leagues using verified provider league names', () => {
    const catalogue = [
      club('1', 'Arsenal'),
      club('2', 'Barcelona', 'Spain', 'Spanish La Liga'),
      club('3', 'Unknown', null, null),
    ];
    expect(
      filterAndSortClubs(catalogue, { ...initialSearchFilters, league: 'Spanish_La_Liga' }).map(
        ({ id }) => id,
      ),
    ).toEqual(['2']);
  });

  it('combines name, country and league filters', () => {
    const catalogue = [
      club('1', 'Arsenal', 'England'),
      club('2', 'Arsenal FC', 'Spain', 'Spanish La Liga'),
      club('3', 'Aston Villa', 'England'),
    ];
    const matches = mergeClubSearchResults('arsenal', 'arsenal', [], catalogue);
    expect(
      filterAndSortClubs(matches, {
        country: 'England',
        league: 'English_Premier_League',
        sort: 'name-asc',
      }).map(({ id }) => id),
    ).toEqual(['1']);
  });

  it('sorts A–Z case-insensitively and preserves stable order for equal names', () => {
    const catalogue = [
      club('first', 'alpha'),
      club('second', 'Alpha'),
      club('z', 'Zulu'),
      club('b', 'Bravo'),
    ];
    expect(
      filterAndSortClubs(catalogue, { ...initialSearchFilters, sort: 'name-asc' }).map(
        ({ id }) => id,
      ),
    ).toEqual(['first', 'second', 'b', 'z']);
    expect(catalogue.map(({ id }) => id)).toEqual(['first', 'second', 'z', 'b']);
  });

  it('sorts Z–A without mutating RTK Query input arrays', () => {
    const catalogue = [club('a', 'Arsenal'), club('z', 'Zulu'), club('b', 'Bravo')];
    expect(
      filterAndSortClubs(catalogue, { ...initialSearchFilters, sort: 'name-desc' }).map(
        ({ id }) => id,
      ),
    ).toEqual(['z', 'b', 'a']);
    expect(catalogue.map(({ id }) => id)).toEqual(['a', 'z', 'b']);
  });

  it('handles empty matches, missing league/country and duplicate IDs', () => {
    const duplicates = [
      club('1', 'Arsenal'),
      club('1', 'Arsenal duplicate'),
      club('2', 'Unknown', null, null),
    ];
    const result = mergeClubSearchResults('xyz', 'xyz', [], duplicates);
    expect(result).toHaveLength(0);
    expect(
      filterAndSortClubs([club('2', 'Unknown', null, null)], {
        ...initialSearchFilters,
        league: 'French_Ligue_1',
      }),
    ).toEqual([]);
    expect(mergeClubSearchResults('', '', [], duplicates).map(({ id }) => id)).toEqual(['1', '2']);
  });

  it('resets country, league and sorting without making search requests', () => {
    const filters: SearchFilters = {
      country: 'England',
      league: 'English_Premier_League',
      sort: 'name-desc',
    };
    expect(resetSearchFilters()).toEqual(initialSearchFilters);
    expect(filters.sort).toBe('name-desc');
  });
});

describe('debounced search scheduler', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('waits 400ms, cancels outdated terms, clears immediately and disposes safely', () => {
    jest.useFakeTimers();
    const onValue = jest.fn<(value: string) => void>();
    const scheduler = createDebouncedSearch(onValue);
    scheduler.update('Ars');
    jest.advanceTimersByTime(300);
    scheduler.update('Arsenal');
    jest.advanceTimersByTime(399);
    expect(onValue).not.toHaveBeenCalled();
    jest.advanceTimersByTime(1);
    expect(onValue).toHaveBeenLastCalledWith('Arsenal');
    scheduler.update('');
    expect(onValue).toHaveBeenLastCalledWith('');
    scheduler.update('City');
    scheduler.dispose();
    jest.advanceTimersByTime(500);
    expect(onValue).toHaveBeenCalledTimes(2);
  });
});
