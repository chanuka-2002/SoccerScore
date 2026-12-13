import { describe, expect, it } from '@jest/globals';
import {
  mapLeagueDetails,
  mapLeagueDetailsResponse,
  mapLeagueDirectoryResponse,
  mapLeagueSeasonsResponse,
  mapLeagueStandingsResponse,
  mapLeagueSummary,
} from '../../src/features/leagues/leagueMappers';

const league = {
  idLeague: '4328',
  strLeague: 'English Premier League',
  strCountry: 'England',
  strSport: 'Soccer',
  strBadge: 'https://www.thesportsdb.com/images/media/league/badge/epl.png',
  strLogo: null,
};

describe('league response mapping', () => {
  it('maps a valid summary and rejects malformed or non-football records', () => {
    expect(mapLeagueSummary(league)).toEqual({
      id: '4328',
      name: 'English Premier League',
      country: 'England',
      sport: 'Soccer',
      logoUrl: 'https://www.thesportsdb.com/images/media/league/badge/epl.png',
    });
    expect(mapLeagueSummary({ ...league, strLeague: '  ' })).toBeNull();
    expect(mapLeagueSummary({ ...league, strSport: 'Basketball' })).toBeNull();
  });

  it('maps details, nullable metadata, formation year and safe website/logo URLs', () => {
    expect(
      mapLeagueDetails({
        ...league,
        strDescriptionEN: ' League history ',
        intFormedYear: '1992',
        strWebsite: 'premierleague.com',
        strCurrentSeason: '2026-2027',
      }),
    ).toMatchObject({
      id: '4328',
      description: 'League history',
      formedYear: 1992,
      website: 'https://premierleague.com/',
      currentSeason: '2026-2027',
    });
    expect(
      mapLeagueDetails({
        ...league,
        strCountry: null,
        strBadge: 'javascript:alert(1)',
        intFormedYear: 'unknown',
        strWebsite: 'javascript:alert(1)',
      }),
    ).toMatchObject({ country: null, logoUrl: null, formedYear: null, website: null });
    expect(
      mapLeagueDetailsResponse({ leagues: [{ ...league, idLeague: '9999' }] }, '4328'),
    ).toBeNull();
  });

  it('deduplicates the free directory and excludes invalid or unverified sports', () => {
    expect(
      mapLeagueDirectoryResponse({
        leagues: [league, league, { ...league, idLeague: 'bad' }, { ...league, strSport: 'Rugby' }],
      }),
    ).toHaveLength(1);
    expect(mapLeagueDirectoryResponse({ leagues: null })).toEqual([]);
    expect(() => mapLeagueDirectoryResponse({ unexpected: [] })).toThrow();
  });

  it('maps and deduplicates season identifiers without assuming a complete season list', () => {
    expect(
      mapLeagueSeasonsResponse({
        seasons: [{ strSeason: '2024-2025' }, { strSeason: '2024-2025' }, { strSeason: '' }],
      }),
    ).toEqual([{ season: '2024-2025' }]);
    expect(mapLeagueSeasonsResponse({ seasons: null })).toEqual([]);
  });
});

const standing = {
  idTeam: '133604',
  strTeam: 'Arsenal',
  strBadge: null,
  intRank: '1',
  strSeason: '2026-2027',
  intPlayed: '14',
  intWin: '9',
  intDraw: '4',
  intLoss: '1',
  intGoalsFor: '26',
  intGoalsAgainst: '16',
  intGoalDifference: '10',
  intPoints: '31',
};

describe('standings response mapping', () => {
  it('maps numeric provider strings, preserves rank and season, and preserves input order', () => {
    const mapped = mapLeagueStandingsResponse({
      table: [
        standing,
        { ...standing, idTeam: '133613', strTeam: 'Manchester City', intRank: '2' },
      ],
    });
    expect(mapped.map(({ rank, clubName }) => [rank, clubName])).toEqual([
      [1, 'Arsenal'],
      [2, 'Manchester City'],
    ]);
    expect(mapped[0]).toMatchObject({
      clubId: '133604',
      season: '2026-2027',
      played: 14,
      wins: 9,
      draws: 4,
      losses: 1,
      goalsFor: 26,
      goalsAgainst: 16,
      goalDifference: 10,
      points: 31,
    });
  });

  it('keeps missing statistics nullable and deduplicates by club ID', () => {
    const result = mapLeagueStandingsResponse({
      table: [
        { idTeam: '1', strTeam: 'First', intRank: '4', intPoints: null },
        { idTeam: '1', strTeam: 'Duplicate', intRank: '5', intPoints: '1' },
      ],
    });
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ rank: 4, played: null, points: null, season: null });
  });

  it('rejects invalid numeric records but retains valid partial rows', () => {
    const result = mapLeagueStandingsResponse({
      table: [
        standing,
        { ...standing, idTeam: '2', strTeam: 'Invalid', intPoints: 'not-a-number' },
      ],
    });
    expect(result).toHaveLength(1);
    expect(result[0]?.clubId).toBe('133604');
    expect(() =>
      mapLeagueStandingsResponse({ table: [{ ...standing, intRank: 'bad' }] }),
    ).toThrow();
  });

  it('handles null/empty standings responses and rejects malformed envelopes', () => {
    expect(mapLeagueStandingsResponse({ table: null })).toEqual([]);
    expect(mapLeagueStandingsResponse({ table: [] })).toEqual([]);
    expect(() => mapLeagueStandingsResponse({ results: [] })).toThrow();
  });
});
