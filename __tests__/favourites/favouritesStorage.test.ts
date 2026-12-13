import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  favouritesStorageKey,
  readFavourites,
  writeFavourites,
} from '../../src/features/favourites/storage/favouritesStorage';
import { toClubFavourite, toPlayerFavourite } from '../../src/features/favourites/types';

jest.mock('@react-native-async-storage/async-storage', () => {
  const store = new Map<string, string>();
  return {
    __esModule: true,
    default: {
      getItem: jest.fn(async (key: string) => store.get(key) ?? null),
      setItem: jest.fn(async (key: string, value: string) => {
        store.set(key, value);
      }),
      clear: jest.fn(async () => {
        store.clear();
      }),
    },
  };
});

const club = (id: string) =>
  toClubFavourite(
    { id, name: `Club ${id}`, badgeUrl: null, league: null },
    '2026-01-01T00:00:00.000Z',
  );
const player = (id: string) =>
  toPlayerFavourite(
    { id, name: `Player ${id}`, imageUrl: null, position: 'Forward' },
    '2026-01-01T00:00:00.000Z',
  );
const mockGetItem = jest.mocked(AsyncStorage.getItem);
const mockSetItem = jest.mocked(AsyncStorage.setItem);

describe('versioned per-user favourites storage', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    mockSetItem.mockClear();
    mockGetItem.mockClear();
  });
  it('uses a versioned key isolated to the user ID', () => {
    expect(favouritesStorageKey('user/a')).toBe('soccerscore:favourites:v1:user:user%2Fa');
    expect(favouritesStorageKey('user-a')).not.toBe(favouritesStorageKey('user-b'));
  });
  it('writes and reads only the versioned compact records', async () => {
    await writeFavourites('user-a', [club('1')]);
    expect(await readFavourites('user-a')).toEqual([club('1')]);
    expect(
      JSON.parse((await AsyncStorage.getItem(favouritesStorageKey('user-a'))) ?? 'null'),
    ).toEqual({ version: 1, items: [club('1')] });
  });
  it('treats missing or corrupt JSON as an empty collection', async () => {
    expect(await readFavourites('missing')).toEqual([]);
    await AsyncStorage.setItem(favouritesStorageKey('broken'), '{not-json');
    expect(await readFavourites('broken')).toEqual([]);
  });
  it('rejects unknown schema versions and malformed envelopes', async () => {
    await AsyncStorage.setItem(
      favouritesStorageKey('wrong-version'),
      JSON.stringify({ version: 2, items: [club('1')] }),
    );
    await AsyncStorage.setItem(
      favouritesStorageKey('wrong-shape'),
      JSON.stringify({ version: 1, items: 'not-an-array' }),
    );
    expect(await readFavourites('wrong-version')).toEqual([]);
    expect(await readFavourites('wrong-shape')).toEqual([]);
  });
  it('filters invalid records and deduplicates valid composite IDs', async () => {
    const valid = club('1');
    await AsyncStorage.setItem(
      favouritesStorageKey('mixed'),
      JSON.stringify({
        version: 1,
        items: [
          valid,
          { ...valid, accessToken: 'should-not-survive' },
          valid,
          { ...valid, id: 'player:1' },
          null,
        ],
      }),
    );
    expect(await readFavourites('mixed')).toEqual([valid]);
    expect(JSON.stringify(await readFavourites('mixed'))).not.toContain('accessToken');
  });
  it('keeps the latest queued snapshot when rapid writes race', async () => {
    const first = writeFavourites('rapid', [club('1')]);
    const second = writeFavourites('rapid', [club('2')]);
    await Promise.all([first, second]);
    expect(mockSetItem).toHaveBeenCalledTimes(1);
    expect(await readFavourites('rapid')).toEqual([club('2')]);
  });
  it('does not expose one account collection to another account', async () => {
    await writeFavourites('alice', [club('1'), player('9')]);
    await writeFavourites('bob', [club('2')]);
    expect(await readFavourites('alice')).toEqual([club('1'), player('9')]);
    expect(await readFavourites('bob')).toEqual([club('2')]);
  });
  it('reads legacy club-only versioned records and mixed player records without dropping either kind', async () => {
    await AsyncStorage.setItem(
      favouritesStorageKey('legacy'),
      JSON.stringify({ version: 1, items: [club('5')] }),
    );
    expect(await readFavourites('legacy')).toEqual([club('5')]);
    await writeFavourites('legacy', [club('5'), player('7')]);
    expect(await readFavourites('legacy')).toEqual([club('5'), player('7')]);
  });
  it('keeps club and player favourites with the same numeric provider ID distinct', async () => {
    const sameClub = toClubFavourite({ id: '42', name: 'Club 42', badgeUrl: null, league: null });
    const samePlayer = player('42');
    await writeFavourites('collision', [sameClub, samePlayer]);
    expect((await readFavourites('collision')).map((item) => item.id)).toEqual([
      'club:42',
      'player:42',
    ]);
  });
  it('propagates actual storage read and write failures for UI recovery', async () => {
    mockGetItem.mockRejectedValueOnce(new Error('storage unavailable'));
    mockSetItem.mockRejectedValueOnce(new Error('storage unavailable'));
    await expect(readFavourites('failed-read')).rejects.toThrow('storage unavailable');
    await expect(writeFavourites('failed-write', [club('1')])).rejects.toThrow(
      'storage unavailable',
    );
  });
});
