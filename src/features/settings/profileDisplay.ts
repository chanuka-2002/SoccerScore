export interface ProfileFields {
  firstName?: string | null;
  lastName?: string | null;
  username?: string | null;
  email?: string | null;
}

function clean(value: string | null | undefined): string | null {
  const normalized = value?.trim();
  return normalized || null;
}

export function profileDisplayName(profile: ProfileFields): string {
  const name = [clean(profile.firstName), clean(profile.lastName)].filter(Boolean).join(' ');
  return name || clean(profile.username) || 'Name unavailable';
}

export function profileInitials(profile: ProfileFields): string | null {
  const first = clean(profile.firstName)?.[0];
  const last = clean(profile.lastName)?.[0];
  if (!first && !last) return null;
  return `${first ?? ''}${last ?? ''}`.toLocaleUpperCase();
}

export function profileFieldValue(value: string | null | undefined): string {
  return clean(value) ?? 'Not provided';
}
