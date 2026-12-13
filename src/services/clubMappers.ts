import { z } from 'zod';
import type { ClubDetails, ClubSummary } from '../types/football';
import { websiteUrl } from '../utils/websiteUrl';

const nullableText = z
  .unknown()
  .optional()
  .transform((value) => (typeof value === 'string' && value.trim() ? value.trim() : null));
const teamSchema = z.object({
  idTeam: z.string().trim().regex(/^\d+$/),
  strTeam: z.string().trim().min(1),
  strSport: nullableText,
  strBadge: nullableText,
  idLeague: nullableText,
  strLeague: nullableText,
  strCountry: nullableText,
  strDescriptionEN: nullableText,
  strStadium: nullableText,
  strLocation: nullableText,
  intFormedYear: nullableText,
  strWebsite: nullableText,
});
/** Validated provider contract, separate from the app model. */
export type SportsDbTeamResponse = z.infer<typeof teamSchema>;
const envelopeSchema = z.object({ teams: z.array(z.unknown()).nullable() });
export type SportsDbTeamsResponse = z.infer<typeof envelopeSchema>;

export function mapClubDetails(value: unknown): ClubDetails | null {
  const parsed = teamSchema.safeParse(value);
  if (!parsed.success) return null;
  const team = parsed.data;
  if (team.strSport && team.strSport !== 'Soccer') return null;
  return {
    id: team.idTeam,
    name: team.strTeam,
    badgeUrl: websiteUrl(team.strBadge),
    league: team.strLeague ? { id: team.idLeague, name: team.strLeague } : null,
    country: team.strCountry,
    description: team.strDescriptionEN,
    stadium: team.strStadium,
    location: team.strLocation,
    foundedYear:
      team.intFormedYear && /^\d{4}$/.test(team.intFormedYear) && team.intFormedYear !== '0000'
        ? team.intFormedYear
        : null,
    website: websiteUrl(team.strWebsite),
  };
}
export function mapClubResponse(value: unknown): ClubDetails[] {
  const envelope = envelopeSchema.safeParse(value);
  if (!envelope.success) throw new Error('Invalid football response.');
  const rows = envelope.data.teams ?? [];
  const clubs = new Map<string, ClubDetails>();
  for (const row of rows) {
    const club = mapClubDetails(row);
    if (club && !clubs.has(club.id)) clubs.set(club.id, club);
  }
  if (rows.length && !clubs.size) throw new Error('No usable football records.');
  return [...clubs.values()];
}
export function mapClubSummaries(value: unknown): ClubSummary[] {
  return mapClubResponse(value).map(({ id, name, badgeUrl, league, country }) => ({
    id,
    name,
    badgeUrl,
    league,
    country,
  }));
}

/** Search treats provider null/empty results and invalid individual records as no usable matches. */
export function mapClubSearchSummaries(value: unknown): ClubSummary[] {
  const envelope = envelopeSchema.safeParse(value);
  if (!envelope.success) throw new Error('Invalid club search response.');
  const clubs = new Map<string, ClubSummary>();
  for (const row of envelope.data.teams ?? []) {
    const club = mapClubDetails(row);
    if (club && !clubs.has(club.id)) {
      clubs.set(club.id, {
        id: club.id,
        name: club.name,
        badgeUrl: club.badgeUrl,
        league: club.league,
        country: club.country,
      });
    }
  }
  return [...clubs.values()];
}
