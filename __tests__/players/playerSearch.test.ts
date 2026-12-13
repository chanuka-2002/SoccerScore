import { describe, expect, it } from '@jest/globals';
import { mergePlayerResults } from '../../src/features/players/cachedPlayerCatalogue';
import type { PlayerSummary } from '../../src/features/players/types';
import {
  filterFavourites,
  toClubFavourite,
  toPlayerFavourite,
} from '../../src/features/favourites/types';

const makePlayer = (id: string, name: string): PlayerSummary => ({
  id,
  name,
  nationality: null,
  dateOfBirth: null,
  position: null,
  role: 'Active',
  shirtNumber: null,
  currentClub: null,
  imageUrl: null,
});

describe('player search cache supplement', () => {
  it('merges remote results with matching cached squads without duplicate IDs', () => {
    expect(
      mergePlayerResults(
        [makePlayer('1', 'Alex Player')],
        [makePlayer('1', 'Alex Player'), makePlayer('2', 'Alexander Player')],
        'alex',
      ).map((player) => player.id),
    ).toEqual(['1', '2']);
  });
  it('filters cached squads locally and returns no unrelated players', () => {
    expect(
      mergePlayerResults(
        [],
        [makePlayer('2', 'Jordan Player'), makePlayer('3', 'Alex Player')],
        'jord',
      ),
    ).toEqual([makePlayer('2', 'Jordan Player')]);
  });
  it('filters mixed persisted summaries by All, Clubs and Players', () => {
    const mixed = [
      toClubFavourite({ id: '1', name: 'Club', badgeUrl: null, league: null }),
      toPlayerFavourite({ id: '1', name: 'Player', imageUrl: null, position: null }),
    ];
    expect(filterFavourites(mixed, 'all')).toHaveLength(2);
    expect(filterFavourites(mixed, 'club').map((item) => item.id)).toEqual(['club:1']);
    expect(filterFavourites(mixed, 'player').map((item) => item.id)).toEqual(['player:1']);
  });
});
