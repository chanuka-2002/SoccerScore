import { z } from 'zod';
import { websiteUrl } from '../../utils/websiteUrl';
import type { LeagueDetails, LeagueSeason, LeagueStanding, LeagueSummary } from './types';

const nullableText = z
  .unknown()
  .optional()
  .transform((value) => (typeof value === 'string' && value.trim() ? value.trim() : null));
const leagueSchema = z.object({
  idLeague: z.string().trim().regex(/^\d+$/),
  strLeague: z.string().trim().min(1),
  strCountry: nullableText,
  strSport: nullableText,
  strBadge: nullableText,
  strLogo: nullableText,
});
const detailsSchema = leagueSchema.extend({
  strDescriptionEN: nullableText,
  intFormedYear: nullableText,
  strWebsite: nullableText,
  strCurrentSeason: nullableText,
});
const leagueEnvelopeSchema = z.object({ leagues: z.array(z.unknown()).nullable() });
const seasonEnvelopeSchema = z.object({ seasons: z.array(z.unknown()).nullable() });
const seasonSchema = z.object({ strSeason: z.string().trim().min(1).max(24) });
const standingEnvelopeSchema = z.object({ table: z.array(z.unknown()).nullable() });
const standingSchema = z.object({
  idTeam: z.string().trim().regex(/^\d+$/),
  strTeam: z.string().trim().min(1),
  strBadge: nullableText,
  intRank: z.unknown().optional(),
  strSeason: nullableText,
  intPlayed: z.unknown().optional(),
  intWin: z.unknown().optional(),
  intDraw: z.unknown().optional(),
  intLoss: z.unknown().optional(),
  intGoalsFor: z.unknown().optional(),
  intGoalsAgainst: z.unknown().optional(),
  intGoalDifference: z.unknown().optional(),
  intPoints: z.unknown().optional(),
});

/** Provider response contracts stay separate from the normalized app models. */
export type SportsDbLeagueResponse = z.infer<typeof leagueSchema>;
export type SportsDbLeagueDetailsResponse = z.infer<typeof detailsSchema>;

function safeImageUrl(value: string | null): string | null {
  return websiteUrl(value);
}

export function mapLeagueSummary(value: unknown): LeagueSummary | null {
  const parsed = leagueSchema.safeParse(value);
  if (!parsed.success) return null;
  const league = parsed.data;
  if (league.strSport && league.strSport !== 'Soccer') return null;
  return {
    id: league.idLeague,
    name: league.strLeague,
    country: league.strCountry,
    sport: league.strSport,
    logoUrl: safeImageUrl(league.strBadge) ?? safeImageUrl(league.strLogo),
  };
}

export function mapLeagueDirectoryResponse(value: unknown): LeagueSummary[] {
  const parsed = leagueEnvelopeSchema.safeParse(value);
  if (!parsed.success) throw new Error('Invalid league directory response.');
  const leagues = new Map<string, LeagueSummary>();
  for (const row of parsed.data.leagues ?? []) {
    const league = mapLeagueSummary(row);
    if (league && league.sport === 'Soccer' && !leagues.has(league.id)) {
      leagues.set(league.id, league);
    }
  }
  if (parsed.data.leagues?.length && !leagues.size)
    throw new Error('No usable football leagues were returned.');
  return [...leagues.values()];
}

export function mapLeagueDetails(value: unknown): LeagueDetails | null {
  const parsed = detailsSchema.safeParse(value);
  if (!parsed.success) return null;
  const summary = mapLeagueSummary(parsed.data);
  if (!summary || summary.sport !== 'Soccer') return null;
  const formedYear = parsed.data.intFormedYear;
  return {
    ...summary,
    description: parsed.data.strDescriptionEN,
    formedYear:
      formedYear && /^\d{4}$/.test(formedYear) && formedYear !== '0000' ? Number(formedYear) : null,
    website: websiteUrl(parsed.data.strWebsite),
    currentSeason: parsed.data.strCurrentSeason,
  };
}

export function mapLeagueDetailsResponse(
  value: unknown,
  expectedId?: string,
): LeagueDetails | null {
  const parsed = leagueEnvelopeSchema.safeParse(value);
  if (!parsed.success) throw new Error('Invalid league details response.');
  for (const row of parsed.data.leagues ?? []) {
    const details = mapLeagueDetails(row);
    if (details && (!expectedId || details.id === expectedId)) return details;
  }
  return null;
}

export function mapLeagueSeasonsResponse(value: unknown): LeagueSeason[] {
  const parsed = seasonEnvelopeSchema.safeParse(value);
  if (!parsed.success) throw new Error('Invalid league seasons response.');
  const seasons = new Set<string>();
  for (const row of parsed.data.seasons ?? []) {
    const season = seasonSchema.safeParse(row);
    if (season.success) seasons.add(season.data.strSeason);
  }
  if (parsed.data.seasons?.length && !seasons.size)
    throw new Error('No usable seasons were returned.');
  return [...seasons].map((season) => ({ season }));
}

const invalidInteger = Symbol('invalid integer');
type ParsedInteger = number | null | typeof invalidInteger;

function nullableInteger(value: unknown): ParsedInteger {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value === 'number' && Number.isSafeInteger(value)) return value;
  if (typeof value === 'string' && /^-?\d+$/.test(value.trim())) {
    const parsed = Number(value);
    return Number.isSafeInteger(parsed) ? parsed : invalidInteger;
  }
  return invalidInteger;
}

export function mapLeagueStandingsResponse(value: unknown): LeagueStanding[] {
  const parsed = standingEnvelopeSchema.safeParse(value);
  if (!parsed.success) throw new Error('Invalid league standings response.');
  const standings = new Map<string, LeagueStanding>();
  for (const row of parsed.data.table ?? []) {
    const record = standingSchema.safeParse(row);
    if (!record.success) continue;
    const source = record.data;
    const rank = nullableInteger(source.intRank);
    const values = [
      nullableInteger(source.intPlayed),
      nullableInteger(source.intWin),
      nullableInteger(source.intDraw),
      nullableInteger(source.intLoss),
      nullableInteger(source.intGoalsFor),
      nullableInteger(source.intGoalsAgainst),
      nullableInteger(source.intGoalDifference),
      nullableInteger(source.intPoints),
    ];
    if (rank === null || rank === invalidInteger || values.includes(invalidInteger)) continue;
    if (standings.has(source.idTeam)) continue;
    const [played, wins, draws, losses, goalsFor, goalsAgainst, goalDifference, points] = values;
    standings.set(source.idTeam, {
      clubId: source.idTeam,
      clubName: source.strTeam,
      badgeUrl: safeImageUrl(source.strBadge),
      rank,
      season: source.strSeason,
      played: played as number | null,
      wins: wins as number | null,
      draws: draws as number | null,
      losses: losses as number | null,
      goalsFor: goalsFor as number | null,
      goalsAgainst: goalsAgainst as number | null,
      goalDifference: goalDifference as number | null,
      points: points as number | null,
    });
  }
  if (parsed.data.table?.length && !standings.size)
    throw new Error('No usable standings rows were returned.');
  return [...standings.values()];
}
