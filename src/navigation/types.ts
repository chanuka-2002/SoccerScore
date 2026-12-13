import type { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Search: undefined;
  Matches: { mode?: 'upcoming' | 'results'; leagueId?: string } | undefined;
  Favourites: undefined;
  Settings: undefined;
};

export type RootStackParamList = {
  AuthStack: NavigatorScreenParams<AuthStackParamList> | undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  ClubDetails: { clubId: string };
  LeagueDetails: { leagueId: string };
  PlayerDetails: { playerId: string };
  MatchDetails: { matchId: string };
  About: undefined;
};
