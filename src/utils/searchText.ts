/** Normalizes user-entered search terms without changing their display casing. */
export function normalizeSearchText(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

export function searchTextMatches(value: string, query: string): boolean {
  const normalizedQuery = normalizeSearchText(query).toLocaleLowerCase();
  return value.toLocaleLowerCase().includes(normalizedQuery);
}
