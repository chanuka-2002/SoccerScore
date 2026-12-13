import { describe, expect, it } from '@jest/globals';
import {
  mapMatchDetails,
  mapMatchSummaries,
  mapMatchSummary,
  normalizeMatchStatus,
  sortMatches,
} from '../../src/features/matches/matchMappers';

const event = {
  idEvent: '9001',
  idLeague: '4328',
  strLeague: 'Premier League',
  strSeason: '2026-2027',
  dateEvent: '2026-12-12',
  strTime: '18:30:00',
  strStatus: 'Finished',
  idHomeTeam: '1',
  strHomeTeam: 'Home',
  strHomeTeamBadge: 'https://example.com/home.png',
  idAwayTeam: '2',
  strAwayTeam: 'Away',
  intHomeScore: '0',
  intAwayScore: 2,
};

describe('match response mapping', () => {
  it('maps provider event fields and preserves a valid zero score', () => {
    expect(mapMatchSummary(event)).toMatchObject({
      id: '9001',
      date: '2026-12-12',
      time: '18:30',
      status: 'finished',
      homeScore: 0,
      awayScore: 2,
    });
  });
  it('rejects records without a valid event ID and safely maps malformed/null records', () => {
    expect(mapMatchSummary(null)).toBeNull();
    expect(mapMatchSummary({ ...event, idEvent: 'invalid' })).toBeNull();
    expect(
      mapMatchSummary({
        ...event,
        dateEvent: '2026-02-31',
        strTime: 'soon',
        strHomeTeamBadge: 'http://unsafe.test/b.png',
      }),
    ).toMatchObject({ date: null, time: null, home: { badgeUrl: null } });
  });
  it('maps nullable fields without inferring finished status from an old date', () => {
    const mapped = mapMatchSummary({
      idEvent: '5',
      dateEvent: '2001-01-01',
      intHomeScore: null,
      intAwayScore: null,
    });
    expect(mapped).toMatchObject({
      status: 'unknown',
      homeScore: null,
      awayScore: null,
      home: { name: null },
    });
  });
  it('deduplicates valid records in stable provider order and accepts either event envelope', () => {
    expect(
      mapMatchSummaries({
        events: [event, { ...event, strEvent: 'duplicate' }, null, { ...event, idEvent: '9002' }],
      }).map(({ id }) => id),
    ).toEqual(['9001', '9002']);
    expect(mapMatchSummaries({ results: [event] })).toHaveLength(1);
    expect(mapMatchSummaries({ events: null })).toEqual([]);
  });
  it('maps a matching details response only and allowlists useful match information', () => {
    expect(
      mapMatchDetails(
        {
          events: [
            {
              ...event,
              strVenue: 'Ground',
              intRound: '3',
              strDescriptionEN: 'Details',
              strSocial: 'discard',
            },
          ],
        },
        '9001',
      ),
    ).toMatchObject({ venue: 'Ground', round: '3', description: 'Details' });
    expect(mapMatchDetails({ events: [event] }, '999')).toBeNull();
  });
  it('normalizes only explicit known status labels', () => {
    expect(normalizeMatchStatus('Postponed')).toBe('postponed');
    expect(normalizeMatchStatus('Cancelled')).toBe('cancelled');
    expect(normalizeMatchStatus('')).toBe('unknown');
    expect(normalizeMatchStatus('2026-12-12')).toBe('unknown');
  });
  it('sorts results newest first, upcoming oldest first, and leaves unknown dates last', () => {
    const first = mapMatchSummary({ ...event, idEvent: '1', dateEvent: '2026-01-01' })!;
    const later = mapMatchSummary({ ...event, idEvent: '2', dateEvent: '2027-01-01' })!;
    const unknown = mapMatchSummary({ ...event, idEvent: '3', dateEvent: null })!;
    expect(sortMatches([later, unknown, first], 'upcoming').map(({ id }) => id)).toEqual([
      '1',
      '2',
      '3',
    ]);
    expect(sortMatches([first, unknown, later], 'results').map(({ id }) => id)).toEqual([
      '2',
      '1',
      '3',
    ]);
  });
});
