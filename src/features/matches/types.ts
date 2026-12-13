export type MatchStatus =
  'scheduled' | 'finished' | 'in_progress' | 'postponed' | 'cancelled' | 'unknown';

export interface MatchTeam {
  id: string | null;
  name: string | null;
  badgeUrl: string | null;
}

export interface MatchSummary {
  id: string;
  leagueId: string | null;
  leagueName: string | null;
  season: string | null;
  date: string | null;
  time: string | null;
  status: MatchStatus;
  home: MatchTeam;
  away: MatchTeam;
  homeScore: number | null;
  awayScore: number | null;
}

export interface MatchDetails extends MatchSummary {
  venue: string | null;
  round: string | null;
  country: string | null;
  description: string | null;
}

export type MatchMode = 'upcoming' | 'results';
