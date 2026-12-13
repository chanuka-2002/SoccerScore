export interface LeagueSummary {
  id: string;
  name: string;
  country: string | null;
  sport: string | null;
  logoUrl: string | null;
}

export interface LeagueDetails extends LeagueSummary {
  description: string | null;
  formedYear: number | null;
  website: string | null;
  currentSeason: string | null;
}

export interface LeagueSeason {
  season: string;
}

export interface LeagueStanding {
  clubId: string;
  clubName: string;
  badgeUrl: string | null;
  rank: number;
  season: string | null;
  played: number | null;
  wins: number | null;
  draws: number | null;
  losses: number | null;
  goalsFor: number | null;
  goalsAgainst: number | null;
  goalDifference: number | null;
  points: number | null;
}
