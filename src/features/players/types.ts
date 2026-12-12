export interface PlayerSummary {
  id: string;
  name: string;
  nationality: string | null;
  dateOfBirth: string | null;
  position: string | null;
  role: string | null;
  shirtNumber: string | null;
  currentClub: { id: string | null; name: string | null } | null;
  imageUrl: string | null;
}

export interface PlayerDetails extends PlayerSummary {
  age: number | null;
  biography: string | null;
  height: string | null;
  weight: string | null;
}
