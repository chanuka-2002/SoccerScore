export interface LeagueSummary {
  id: string | null;
  name: string;
}
export interface ClubSummary {
  id: string;
  name: string;
  badgeUrl: string | null;
  league: LeagueSummary | null;
  country: string | null;
}
export interface ClubDetails extends ClubSummary {
  description: string | null;
  stadium: string | null;
  location: string | null;
  foundedYear: string | null;
  website: string | null;
}
