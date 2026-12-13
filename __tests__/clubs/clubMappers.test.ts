import { describe, expect, it } from '@jest/globals';
import { mapClubDetails, mapClubResponse, mapClubSummaries } from '../../src/services/clubMappers';
import { websiteUrl } from '../../src/utils/websiteUrl';

// Synthetic fixtures are confined to tests; production always calls the provider.
const team = {
  idTeam: '123',
  strTeam: 'Test Club',
  strSport: 'Soccer',
  strBadge: 'https://example.com/badge.png',
  strLeague: 'Test League',
  idLeague: '456',
  strCountry: 'Test Country',
  strDescriptionEN: 'Provider description',
  strStadium: 'Test Ground',
  strLocation: 'Test Location',
  intFormedYear: '1900',
  strWebsite: 'www.example.com',
};

describe('club mapping', () => {
  it('maps details from provider fields without inventing stadium data', () => {
    expect(mapClubDetails(team)).toEqual({
      id: '123',
      name: 'Test Club',
      badgeUrl: team.strBadge,
      league: { id: '456', name: 'Test League' },
      country: 'Test Country',
      description: 'Provider description',
      stadium: 'Test Ground',
      location: 'Test Location',
      foundedYear: '1900',
      website: 'https://www.example.com/',
    });
  });
  it('keeps summary data separate from detail-only fields', () => {
    expect(mapClubSummaries({ teams: [team] })[0]).not.toHaveProperty('description');
  });
  it('normalizes absent, null, blank and malformed optional fields', () => {
    expect(
      mapClubDetails({
        idTeam: '123',
        strTeam: ' Name ',
        strCountry: null,
        strBadge: 42,
        strDescriptionEN: {},
        intFormedYear: 'unknown',
        strStadium: '  ',
      }),
    ).toEqual({
      id: '123',
      name: 'Name',
      badgeUrl: null,
      league: null,
      country: null,
      description: null,
      stadium: null,
      location: null,
      foundedYear: null,
      website: null,
    });
  });
  it.each([
    null,
    {},
    { ...team, idTeam: 123 },
    { ...team, idTeam: '' },
    { ...team, strTeam: ' ' },
    { ...team, strSport: 'Basketball' },
  ])('rejects an invalid record: %j', (row) => {
    expect(mapClubDetails(row)).toBeNull();
  });
  it('deduplicates by ID, keeps the first valid record and skips invalid rows', () => {
    expect(
      mapClubResponse({ teams: [null, team, { ...team, strTeam: 'Duplicate' }] }),
    ).toHaveLength(1);
    expect(mapClubResponse({ teams: [team, team] })[0].name).toBe('Test Club');
  });
  it.each([{ teams: null }, { teams: [] }])('recognizes genuine empty results', (response) => {
    expect(mapClubResponse(response)).toEqual([]);
  });
  it.each([{}, { teams: 'bad' }, { teams: [{}] }])(
    'distinguishes corrupt responses from empty results',
    (response) => {
      expect(() => mapClubResponse(response)).toThrow();
    },
  );
});
describe('website URL validation', () => {
  it.each([
    'javascript:alert(1)',
    'file:///etc/passwd',
    'data:text/plain,test',
    '//example.com',
    'https://user:pass@example.com',
    'not a website',
    'https://',
    null,
    42,
  ])('rejects unsafe/malformed value %j', (value) => {
    expect(websiteUrl(value)).toBeNull();
  });
  it.each(['https://example.com/club', 'http://example.com/club'])(
    'preserves supported URL %s',
    (value) => {
      expect(websiteUrl(value)).toBe(value);
    },
  );
  it('supports a provider bare domain', () =>
    expect(websiteUrl('www.example.com')).toBe('https://www.example.com/'));
});
