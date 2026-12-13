import type { MatchDetails, MatchStatus, MatchSummary, MatchTeam } from './types';

type UnknownRecord = Record<string, unknown>;

function record(value: unknown): UnknownRecord | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as UnknownRecord)
    : null;
}

function text(value: unknown): string | null {
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  const result = String(value).trim();
  return result.length ? result : null;
}

function id(value: unknown): string | null {
  const result = text(value);
  return result && /^\d+$/.test(result) ? result : null;
}

function badge(value: unknown): string | null {
  const result = text(value);
  if (!result) return null;
  try {
    const url = new URL(result);
    return url.protocol === 'https:' ? url.toString() : null;
  } catch {
    return null;
  }
}

function score(value: unknown): number | null {
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  if (typeof value === 'string' && !/^\d+$/.test(value.trim())) return null;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : null;
}

function date(value: unknown): string | null {
  const result = text(value);
  if (!result || !/^\d{4}-\d{2}-\d{2}$/.test(result)) return null;
  const parsed = new Date(`${result}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === result
    ? result
    : null;
}

function time(value: unknown): string | null {
  const result = text(value);
  return result &&
    /^\d{2}:\d{2}(?::\d{2})?$/.test(result) &&
    Number(result.slice(0, 2)) < 24 &&
    Number(result.slice(3, 5)) < 60
    ? result.slice(0, 5)
    : null;
}

export function normalizeMatchStatus(value: unknown): MatchStatus {
  const status = text(value)?.toLocaleLowerCase();
  if (!status) return 'unknown';
  if (/^(finished|ft|aet|pen)$/.test(status)) return 'finished';
  if (/^(not started|scheduled|ns|tbd)$/.test(status)) return 'scheduled';
  if (/^(in progress|live|1h|2h|ht)$/.test(status)) return 'in_progress';
  if (status.includes('postpon')) return 'postponed';
  if (status.includes('cancel')) return 'cancelled';
  return 'unknown';
}

function mapTeam(source: UnknownRecord, side: 'Home' | 'Away'): MatchTeam {
  return {
    id: id(source[`id${side}Team`]),
    name: text(source[`str${side}Team`]),
    badgeUrl: badge(source[`str${side}TeamBadge`]),
  };
}

export function mapMatchSummary(value: unknown): MatchSummary | null {
  const source = record(value);
  const matchId = source && id(source.idEvent);
  if (!source || !matchId) return null;
  return {
    id: matchId,
    leagueId: id(source.idLeague),
    leagueName: text(source.strLeague),
    season: text(source.strSeason),
    date: date(source.dateEventLocal) ?? date(source.dateEvent),
    time: time(source.strTimeLocal) ?? time(source.strTime),
    status: normalizeMatchStatus(source.strStatus),
    home: mapTeam(source, 'Home'),
    away: mapTeam(source, 'Away'),
    homeScore: score(source.intHomeScore),
    awayScore: score(source.intAwayScore),
  };
}

export function mapMatchSummaries(value: unknown): MatchSummary[] {
  const source = record(value);
  const rows = source?.events ?? source?.results;
  if (!Array.isArray(rows)) return [];
  const unique = new Map<string, MatchSummary>();
  for (const row of rows) {
    const match = mapMatchSummary(row);
    if (match && !unique.has(match.id)) unique.set(match.id, match);
  }
  return [...unique.values()];
}

export function mapMatchDetails(value: unknown, expectedId: string): MatchDetails | null {
  const source = record(value);
  const rows = source?.events;
  if (!Array.isArray(rows)) return null;
  for (const row of rows) {
    const summary = mapMatchSummary(row);
    const item = record(row);
    if (summary?.id === expectedId && item) {
      return {
        ...summary,
        venue: text(item.strVenue),
        round: text(item.intRound),
        country: text(item.strCountry),
        description: text(item.strDescriptionEN),
      };
    }
  }
  return null;
}

export function deduplicateMatches(matches: readonly MatchSummary[]): MatchSummary[] {
  const unique = new Map<string, MatchSummary>();
  for (const match of matches) if (!unique.has(match.id)) unique.set(match.id, match);
  return [...unique.values()];
}

export function sortMatches(
  matches: readonly MatchSummary[],
  mode: 'upcoming' | 'results',
): MatchSummary[] {
  const direction = mode === 'upcoming' ? 1 : -1;
  return [...matches].sort((left, right) => {
    const a = left.date ? Date.parse(`${left.date}T${left.time ?? '00:00'}:00Z`) : NaN;
    const b = right.date ? Date.parse(`${right.date}T${right.time ?? '00:00'}:00Z`) : NaN;
    if (Number.isNaN(a) && Number.isNaN(b)) return 0;
    if (Number.isNaN(a)) return 1;
    if (Number.isNaN(b)) return -1;
    return direction * (a - b);
  });
}
