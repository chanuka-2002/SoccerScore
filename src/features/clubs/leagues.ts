/** T01-verified query configuration, not API response data or invented IDs. */
export const discoveryLeagues = [
  { name: 'Premier League', query: 'English_Premier_League' },
  { name: 'La Liga', query: 'Spanish_La_Liga' },
  { name: 'Bundesliga', query: 'German_Bundesliga' },
  { name: 'Serie A', query: 'Italian_Serie_A' },
  { name: 'Ligue 1', query: 'French_Ligue_1' },
] as const;
export type DiscoveryLeague = (typeof discoveryLeagues)[number]['query'];
