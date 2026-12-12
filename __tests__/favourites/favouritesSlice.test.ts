import { describe, expect, it, jest } from '@jest/globals';
import { logout } from '../../src/features/auth/authThunks';
import reducer, {
  hydrateFavourites,
  removeFavourite,
  toggleFavourite,
  type FavouritesState,
} from '../../src/features/favourites/favouritesSlice';
import {
  toClubFavourite,
  toPlayerFavourite,
  type ClubFavourite,
} from '../../src/features/favourites/types';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: { getItem: jest.fn(async () => null), setItem: jest.fn(async () => undefined) },
}));

const favourite = (id = '1'): ClubFavourite =>
  toClubFavourite(
    {
      id,
      name: `Club ${id}`,
      badgeUrl: 'https://example.test/badge.png',
      league: { name: 'League' },
    },
    '2026-01-01T00:00:00.000Z',
  );
const readyState = (): FavouritesState => ({
  activeUserId: 'user-a',
  items: [],
  hydrationStatus: 'ready',
  persistenceStatus: 'idle',
  error: null,
  requestId: null,
  revision: 0,
});

describe('favourites state and domain model', () => {
  it('creates a compact allowlisted club summary with a composite ID', () => {
    expect(favourite()).toEqual({
      id: 'club:1',
      entityId: '1',
      kind: 'club',
      name: 'Club 1',
      imageUrl: 'https://example.test/badge.png',
      subtitle: 'League',
      dateAdded: '2026-01-01T00:00:00.000Z',
    });
  });
  it('ignores toggles until account hydration has completed', () => {
    const loading = reducer(undefined, hydrateFavourites.pending('request-a', 'user-a'));
    expect(
      reducer(loading, toggleFavourite({ userId: 'user-a', favourite: favourite() })).items,
    ).toEqual([]);
  });
  it('adds and removes through toggle while keeping stable unique IDs', () => {
    const added = reducer(
      readyState(),
      toggleFavourite({ userId: 'user-a', favourite: favourite() }),
    );
    expect(added.items.map((item) => item.id)).toEqual(['club:1']);
    const duplicate = reducer(added, toggleFavourite({ userId: 'user-a', favourite: favourite() }));
    expect(duplicate.items).toEqual([]);
  });
  it('adds and removes player favourites with a collision-safe composite ID', () => {
    const sameNumberClub = favourite('77');
    const player = toPlayerFavourite({
      id: '77',
      name: 'Player 77',
      imageUrl: null,
      position: 'Forward',
    });
    const clubAdded = reducer(
      readyState(),
      toggleFavourite({ userId: 'user-a', favourite: sameNumberClub }),
    );
    const mixed = reducer(clubAdded, toggleFavourite({ userId: 'user-a', favourite: player }));
    expect(mixed.items.map((item) => item.id)).toEqual(['player:77', 'club:77']);
    const removed = reducer(mixed, toggleFavourite({ userId: 'user-a', favourite: player }));
    expect(removed.items.map((item) => item.id)).toEqual(['club:77']);
  });
  it('supports explicit removal and increments persistence revision', () => {
    const initial = { ...readyState(), items: [favourite()] };
    const removed = reducer(initial, removeFavourite({ userId: 'user-a', favouriteId: 'club:1' }));
    expect(removed.items).toEqual([]);
    expect(removed.revision).toBe(1);
    expect(removed.persistenceStatus).toBe('saving');
  });
  it('rejects actions from another account', () => {
    const state = reducer(
      readyState(),
      toggleFavourite({ userId: 'user-b', favourite: favourite() }),
    );
    expect(state.items).toEqual([]);
  });
  it('discards stale hydration completion after an account switch', () => {
    const stateA = reducer(undefined, hydrateFavourites.pending('request-a', 'user-a'));
    const stateB = reducer(stateA, hydrateFavourites.pending('request-b', 'user-b'));
    const stale = reducer(
      stateB,
      hydrateFavourites.fulfilled([favourite()], 'request-a', 'user-a'),
    );
    expect(stale.activeUserId).toBe('user-b');
    expect(stale.hydrationStatus).toBe('loading');
    expect(stale.items).toEqual([]);
  });
  it('hydrates only the matching account and request', () => {
    const pending = reducer(undefined, hydrateFavourites.pending('request-a', 'user-a'));
    const hydrated = reducer(
      pending,
      hydrateFavourites.fulfilled([favourite()], 'request-a', 'user-a'),
    );
    expect(hydrated).toMatchObject({
      activeUserId: 'user-a',
      hydrationStatus: 'ready',
      items: [favourite()],
    });
  });
  it('keeps state safely unavailable when storage hydration fails', () => {
    const pending = reducer(undefined, hydrateFavourites.pending('request-a', 'user-a'));
    const failed = reducer(
      pending,
      hydrateFavourites.rejected(null, 'request-a', 'user-a', 'Read failed'),
    );
    expect(failed).toMatchObject({ hydrationStatus: 'error', items: [], error: 'Read failed' });
  });
  it('clears only in-memory state after successful logout', () => {
    const populated = { ...readyState(), items: [favourite()] };
    expect(reducer(populated, logout.fulfilled(undefined, 'logout-a', undefined))).toMatchObject({
      activeUserId: null,
      items: [],
      hydrationStatus: 'idle',
    });
  });
});
