import { describe, expect, it } from '@jest/globals';
import {
  configuredLeagueCatalogue,
  mergeLeagueCatalogues,
  searchLeagues,
} from '../../src/features/leagues/leagueCatalogue';
import type { LeagueSummary } from '../../src/features/leagues/types';

const extra: LeagueSummary = {
  id: '9999',
  name: 'Example National League',
  country: 'Exampleland',
  sport: 'Soccer',
  logoUrl: null,
};

describe('league catalogue search', () => {
  it('starts with the five verified leagues and merges distinct provider records', () => {
    expect(configuredLeagueCatalogue.map(({ id }) => id)).toEqual([
      '4328',
      '4335',
      '4331',
      '4332',
      '4334',
    ]);
    const merged = mergeLeagueCatalogues([
      extra,
      { ...configuredLeagueCatalogue[0]!, logoUrl: 'https://example.com/logo.png' },
      extra,
    ]);
    expect(merged).toHaveLength(6);
    expect(merged[0]?.logoUrl).toBe('https://example.com/logo.png');
    expect(merged.at(-1)).toEqual(extra);
  });

  it('matches full and partial league names without case sensitivity', () => {
    expect(searchLeagues([extra], '  NATIONAL ').map(({ id }) => id)).toEqual(['9999']);
    expect(searchLeagues([extra], 'example nation')).toEqual([extra]);
    expect(searchLeagues([extra], 'does not exist')).toEqual([]);
  });

  it('returns the catalogue for an empty query without mutating its input', () => {
    const catalogue = [...configuredLeagueCatalogue];
    expect(searchLeagues(catalogue, '  ')).toEqual(catalogue);
    expect(catalogue).toEqual(configuredLeagueCatalogue);
  });
});
