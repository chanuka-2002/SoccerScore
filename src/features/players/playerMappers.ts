import type { PlayerDetails, PlayerSummary } from './types';

type PlayerRecord = Record<string, unknown>;

function record(value: unknown): PlayerRecord | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as PlayerRecord)
    : null;
}

function text(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function id(value: unknown): string | null {
  if (typeof value === 'number' && Number.isSafeInteger(value) && value > 0) return String(value);
  return typeof value === 'string' && /^\d+$/.test(value) ? value : null;
}

function birthDate(value: unknown): string | null {
  const candidate = text(value);
  if (!candidate || !/^\d{4}-\d{2}-\d{2}$/.test(candidate)) return null;
  const [year, month, day] = candidate.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
    ? candidate
    : null;
}

function shirtNumber(value: unknown): string | null {
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return text(value);
}

export function safePlayerImageUrl(value: unknown): string | null {
  const candidate = text(value);
  if (!candidate) return null;
  try {
    const url = new URL(candidate);
    return url.protocol === 'https:' && url.hostname.length > 0 ? url.toString() : null;
  } catch {
    return null;
  }
}

export type PlayerRoleClassification = 'active-player' | 'coaching-staff' | 'unclassified';

/** Only provider statuses observed and explicitly understood are classified. */
export function classifyPlayerRole(role: string | null): PlayerRoleClassification {
  switch (role?.trim().toLocaleLowerCase()) {
    case 'active':
      return 'active-player';
    case 'coaching':
      return 'coaching-staff';
    default:
      return 'unclassified';
  }
}

export function playerRoleLabel(role: string | null): string {
  switch (classifyPlayerRole(role)) {
    case 'active-player':
      return 'Provider status: Active';
    case 'coaching-staff':
      return 'Coaching staff';
    case 'unclassified':
      return role ? `Provider status: ${role}` : 'Role not provided; classification unknown';
  }
}

export function splitSquadRecords(players: readonly PlayerSummary[]): {
  activePlayers: PlayerSummary[];
  otherRecords: PlayerSummary[];
} {
  return players.reduce<{ activePlayers: PlayerSummary[]; otherRecords: PlayerSummary[] }>(
    (groups, player) => {
      if (classifyPlayerRole(player.role) === 'active-player') groups.activePlayers.push(player);
      else groups.otherRecords.push(player);
      return groups;
    },
    { activePlayers: [], otherRecords: [] },
  );
}

export function mapPlayerSummary(value: unknown): PlayerSummary | null {
  const item = record(value);
  if (!item) return null;
  const playerId = id(item.idPlayer);
  const name = text(item.strPlayer);
  if (!playerId || !name) return null;
  const teamId = id(item.idTeam);
  const teamName = text(item.strTeam);
  return {
    id: playerId,
    name,
    nationality: text(item.strNationality),
    dateOfBirth: birthDate(item.dateBorn),
    position: text(item.strPosition),
    role: text(item.strStatus),
    shirtNumber: shirtNumber(item.strNumber),
    currentClub: teamId || teamName ? { id: teamId, name: teamName } : null,
    imageUrl: safePlayerImageUrl(item.strCutout) ?? safePlayerImageUrl(item.strThumb),
  };
}

export function mapPlayerSummaries(value: unknown, envelope = 'player'): PlayerSummary[] {
  const root = record(value);
  if (!root || !(envelope in root)) throw new Error('Invalid player response envelope');
  const rows = root[envelope];
  if (rows === null) return [];
  if (!Array.isArray(rows)) throw new Error('Invalid player records');
  const unique = new Map<string, PlayerSummary>();
  for (const row of rows) {
    const mapped = mapPlayerSummary(row);
    if (mapped && !unique.has(mapped.id)) unique.set(mapped.id, mapped);
  }
  return [...unique.values()];
}

export function mapPlayerDetails(value: unknown, expectedId?: string): PlayerDetails | null {
  const summary = mapPlayerSummaries(value, 'players').find((player) =>
    expectedId ? player.id === expectedId : true,
  );
  if (!summary) return null;
  const root = record(value);
  const rows = root?.players;
  const item = Array.isArray(rows)
    ? rows.map(record).find((candidate) => candidate && id(candidate.idPlayer) === summary.id)
    : null;
  if (!item) return null;
  return {
    ...summary,
    age: calculatePlayerAge(summary.dateOfBirth),
    biography: text(item.strDescriptionEN),
    height: text(item.strHeight),
    weight: text(item.strWeight),
  };
}

export function calculatePlayerAge(dateOfBirth: string | null, now = new Date()): number | null {
  if (!dateOfBirth || !/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)) return null;
  const [year, month, day] = dateOfBirth.split('-').map(Number);
  const born = new Date(Date.UTC(year, month - 1, day));
  if (
    born.getUTCFullYear() !== year ||
    born.getUTCMonth() !== month - 1 ||
    born.getUTCDate() !== day
  )
    return null;
  let age = now.getUTCFullYear() - year;
  const beforeBirthday =
    now.getUTCMonth() + 1 < month || (now.getUTCMonth() + 1 === month && now.getUTCDate() < day);
  if (beforeBirthday) age -= 1;
  return age >= 0 ? age : null;
}
