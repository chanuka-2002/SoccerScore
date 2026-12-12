/** T01-verified query configuration, not API response data or invented IDs. */
export const discoveryLeagues = [
  {
    id: '4328',
    name: 'Premier League',
    country: 'England',
    query: 'English_Premier_League',
  },
  { id: '4335', name: 'La Liga', country: 'Spain', query: 'Spanish_La_Liga' },
  { id: '4331', name: 'Bundesliga', country: 'Germany', query: 'German_Bundesliga' },
  { id: '4332', name: 'Serie A', country: 'Italy', query: 'Italian_Serie_A' },
  { id: '4334', name: 'Ligue 1', country: 'France', query: 'French_Ligue_1' },
] as const;
export type DiscoveryLeague = (typeof discoveryLeagues)[number]['query'];
