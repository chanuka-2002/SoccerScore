import { describe, expect, it } from '@jest/globals';
import {
  calculatePlayerAge,
  classifyPlayerRole,
  mapPlayerDetails,
  mapPlayerSummaries,
  playerRoleLabel,
  safePlayerImageUrl,
  splitSquadRecords,
} from '../../src/features/players/playerMappers';

const player = (overrides: Record<string, unknown> = {}) => ({
  idPlayer: '9001',
  strPlayer: 'Sample Player',
  idTeam: '133604',
  strTeam: 'Example Club',
  strNationality: null,
  dateBorn: '2000-12-13',
  strPosition: 'Forward',
  strNumber: '9',
  strStatus: 'Active',
  strCutout: 'https://example.test/player.png',
  strDescriptionEN: 'Verified provider biography.',
  ...overrides,
});

describe('player response mapping', () => {
  it('maps allowlisted summary fields and preserves missing values as null', () => {
    expect(
      mapPlayerSummaries({ player: [player({ strNationality: null, strCutout: null })] }),
    ).toEqual([
      expect.objectContaining({
        id: '9001',
        name: 'Sample Player',
        nationality: null,
        dateOfBirth: '2000-12-13',
        currentClub: { id: '133604', name: 'Example Club' },
        shirtNumber: '9',
        imageUrl: null,
      }),
    ]);
  });
  it('skips malformed entries and deduplicates IDs without changing provider order', () => {
    expect(
      mapPlayerSummaries({
        player: [
          player(),
          null,
          { idPlayer: '2' },
          player({ strPlayer: 'Duplicate name' }),
          player({ idPlayer: '9002' }),
        ],
      }).map((item) => item.id),
    ).toEqual(['9001', '9002']);
  });
  it('maps player detail biography and requires the requested ID', () => {
    expect(mapPlayerDetails({ players: [player()] }, '9001')?.biography).toBe(
      'Verified provider biography.',
    );
    expect(mapPlayerDetails({ players: [player()] }, '9002')).toBeNull();
  });
  it('discards invalid birth dates and maps provider shirt numbers', () => {
    expect(
      mapPlayerSummaries({ player: [player({ dateBorn: '2001-02-29', strNumber: null })] })[0],
    ).toEqual(expect.objectContaining({ dateOfBirth: null, shirtNumber: null }));
  });
  it('treats a null player collection as a valid empty result and rejects malformed envelopes', () => {
    expect(mapPlayerSummaries({ player: null })).toEqual([]);
    expect(() => mapPlayerSummaries({ players: [] })).toThrow();
  });
  it('accepts safe HTTPS images only', () => {
    expect(safePlayerImageUrl('https://example.test/a.png')).toBe('https://example.test/a.png');
    expect(safePlayerImageUrl('http://example.test/a.png')).toBeNull();
    expect(safePlayerImageUrl('javascript:alert(1)')).toBeNull();
  });
});

describe('provider squad role classification', () => {
  it('classifies only the verified Active and Coaching statuses', () => {
    expect(classifyPlayerRole('Active')).toBe('active-player');
    expect(classifyPlayerRole(' coaching ')).toBe('coaching-staff');
    expect(classifyPlayerRole('Retired')).toBe('unclassified');
    expect(classifyPlayerRole(null)).toBe('unclassified');
  });

  it('keeps active players separate from coaching and unknown records in stable order', () => {
    const mapped = mapPlayerSummaries({
      player: [
        player({ idPlayer: '1', strStatus: 'Active' }),
        player({ idPlayer: '2', strStatus: 'Coaching', strPosition: 'Assistant Coach' }),
        player({ idPlayer: '3', strStatus: null }),
        player({ idPlayer: '4', strStatus: 'Staff' }),
        null,
        player({ idPlayer: '1', strPlayer: 'Duplicate' }),
      ],
    });
    const split = splitSquadRecords(mapped);

    expect(split.activePlayers.map(({ id }) => id)).toEqual(['1']);
    expect(split.otherRecords.map(({ id }) => id)).toEqual(['2', '3', '4']);
    expect(split.otherRecords.map(({ role }) => classifyPlayerRole(role))).toEqual([
      'coaching-staff',
      'unclassified',
      'unclassified',
    ]);
  });

  it('describes absent provider classification explicitly without asserting active-player status', () => {
    expect(playerRoleLabel(null)).toBe('Role not provided; classification unknown');
  });
});

describe('player age', () => {
  it('subtracts one before the birthday and reports age on and after it', () => {
    expect(calculatePlayerAge('2000-12-13', new Date('2026-12-12T12:00:00Z'))).toBe(25);
    expect(calculatePlayerAge('2000-12-13', new Date('2026-12-13T00:00:00Z'))).toBe(26);
    expect(calculatePlayerAge('2000-12-13', new Date('2026-12-14T00:00:00Z'))).toBe(26);
  });
  it('returns null for missing, invalid, malformed and future birth dates', () => {
    expect(calculatePlayerAge(null)).toBeNull();
    expect(calculatePlayerAge('2001-02-29')).toBeNull();
    expect(calculatePlayerAge('unknown')).toBeNull();
    expect(calculatePlayerAge('2030-01-01', new Date('2026-01-01T00:00:00Z'))).toBeNull();
  });
});
