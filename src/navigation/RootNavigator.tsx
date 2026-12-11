import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { ClubDetailsScreen } from '../features/clubs/screens/ClubDetailsScreen';
import { MatchDetailsScreen } from '../features/matches/screens/MatchDetailsScreen';
import { LeagueDetailsScreen } from '../features/leagues/screens/LeagueDetailsScreen';
import { PlayerDetailsScreen } from '../features/players/screens/PlayerDetailsScreen';
import { AboutScreen } from '../features/settings/screens/AboutScreen';
import { colors } from '../theme';
import { AuthStack } from './AuthStack';
import { MainTabs } from './MainTabs';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="MainTabs"
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerTitleStyle: { color: colors.text },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen component={MainTabs} name="MainTabs" options={{ headerShown: false }} />
      <Stack.Screen component={AuthStack} name="AuthStack" options={{ headerShown: false }} />
      <Stack.Screen component={ClubDetailsScreen} name="ClubDetails" options={{ title: 'Club' }} />
      <Stack.Screen
        component={LeagueDetailsScreen}
        name="LeagueDetails"
        options={{ title: 'League' }}
      />
      <Stack.Screen
        component={PlayerDetailsScreen}
        name="PlayerDetails"
        options={{ title: 'Player' }}
      />
      <Stack.Screen
        component={MatchDetailsScreen}
        name="MatchDetails"
        options={{ title: 'Match' }}
      />
      <Stack.Screen component={AboutScreen} name="About" options={{ title: 'About' }} />
    </Stack.Navigator>
  );
}
