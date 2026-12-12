export type FavouriteKind = 'club' | 'player';

export interface FavouriteEntity {
  id: string;
  entityId: string;
  kind: FavouriteKind;
  name: string;
  imageUrl: string | null;
  subtitle: string | null;
  dateAdded: string;
}

export interface ClubFavourite extends FavouriteEntity {
  kind: 'club';
}

export function toClubFavourite(
  club: {
    id: string;
    name: string;
    badgeUrl: string | null;
    league: { name: string } | null;
  },
  dateAdded = new Date().toISOString(),
): ClubFavourite {
  return {
    id: `club:${club.id}`,
    entityId: club.id,
    kind: 'club',
    name: club.name,
    imageUrl: club.badgeUrl,
    subtitle: club.league?.name ?? null,
    dateAdded,
  };
}

export function isFavouriteEntity(value: unknown): value is FavouriteEntity {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    typeof item.entityId === 'string' &&
    item.id === `${String(item.kind)}:${item.entityId}` &&
    (item.kind === 'club' || item.kind === 'player') &&
    typeof item.name === 'string' &&
    item.name.trim().length > 0 &&
    (item.imageUrl === null || typeof item.imageUrl === 'string') &&
    (item.subtitle === null || typeof item.subtitle === 'string') &&
    typeof item.dateAdded === 'string' &&
    !Number.isNaN(Date.parse(item.dateAdded))
  );
}

/** Projects untrusted persisted JSON onto the small allowlisted storage contract. */
export function sanitizeFavouriteEntity(value: unknown): FavouriteEntity | null {
  if (!isFavouriteEntity(value)) return null;
  return {
    id: value.id,
    entityId: value.entityId,
    kind: value.kind,
    name: value.name,
    imageUrl: value.imageUrl,
    subtitle: value.subtitle,
    dateAdded: value.dateAdded,
  };
}
