import { describe, expect, it } from '@jest/globals';

import { mapClubSearchSummaries } from '../../src/services/clubMappers';

const team = (id: string, name: string) => ({
  idTeam: id,
  strTeam: name,
  strSport: 'Soccer',
  strBadge: null,
  strLeague: 'English Premier League',
  idLeague: '4328',
  strCountry: null,
});

describe('TheSportsDB club search response mapping', () => {
  it('maps verified result fields while retaining unavailable optional fields as null', () => {
    expect(mapClubSearchSummaries({ teams: [team('133604', 'Arsenal')] })).toEqual([
      {
        id: '133604',
        name: 'Arsenal',
        badgeUrl: null,
        league: { id: '4328', name: 'English Premier League' },
        country: null,
      },
    ]);
  });

  it('normalizes null and empty no-result responses to an empty list', () => {
    expect(mapClubSearchSummaries({ teams: null })).toEqual([]);
    expect(mapClubSearchSummaries({ teams: [] })).toEqual([]);
  });

  it('rejects invalid records and deduplicates usable club IDs stably', () => {
    expect(
      mapClubSearchSummaries({
        teams: [team('133604', 'Arsenal'), team('133604', 'Duplicate'), { idTeam: 'bad' }, null],
      }).map(({ id, name }) => [id, name]),
    ).toEqual([['133604', 'Arsenal']]);
  });

  it('rejects malformed response envelopes rather than treating them as empty search results', () => {
    expect(() => mapClubSearchSummaries({ results: [] })).toThrow('Invalid club search response.');
  });
});
