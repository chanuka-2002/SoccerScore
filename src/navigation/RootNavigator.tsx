import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAppDispatch, useAppSelector } from '../app/hooks';
import { ErrorState } from '../components/ErrorState';
import { LoadingIndicator } from '../components/LoadingIndicator';
import { ScreenContainer } from '../components/ScreenContainer';
import {
  selectAuthStatus,
  selectAuthUser,
  selectIsInitializing,
  selectSessionError,
} from '../features/auth/selectors';
import { initializeSession } from '../features/auth/authThunks';
import { hydrateFavourites } from '../features/favourites/favouritesSlice';
import { ClubDetailsScreen } from '../features/clubs/screens/ClubDetailsScreen';
import { MatchDetailsScreen } from '../features/matches/screens/MatchDetailsScreen';
import { LeagueDetailsScreen } from '../features/leagues/screens/LeagueDetailsScreen';
import { PlayerDetailsScreen } from '../features/players/screens/PlayerDetailsScreen';
import { AboutScreen } from '../features/settings/screens/AboutScreen';
import { colors, fontSizes, fontWeights } from '../theme';
import { AuthStack } from './AuthStack';
import { MainTabs } from './MainTabs';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectAuthStatus);
  const user = useAppSelector(selectAuthUser);
  const isInitializing = useAppSelector(selectIsInitializing);
  const sessionError = useAppSelector(selectSessionError);

  useEffect(() => {
    void dispatch(initializeSession());
  }, [dispatch]);

  useEffect(() => {
    if (status === 'authenticated' && user?.id) void dispatch(hydrateFavourites(user.id));
  }, [dispatch, status, user?.id]);

  if (isInitializing) {
    return (
      <ScreenContainer>
        <View style={styles.centered}>
          <LoadingIndicator label="Checking your saved session…" />
        </View>
      </ScreenContainer>
    );
  }

  if (status === 'error') {
    return (
      <ScreenContainer>
        <View style={styles.centered}>
          <ErrorState
            message={sessionError ?? 'Your session could not be restored.'}
            onRetry={() => void dispatch(initializeSession())}
          />
        </View>
      </ScreenContainer>
    );
  }

  const authenticated = status === 'authenticated' && user !== null;

  return (
    <Stack.Navigator
      key={authenticated ? 'protected-navigation' : 'authentication-navigation'}
      initialRouteName={authenticated ? 'MainTabs' : 'AuthStack'}
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.primary,
        headerTitleStyle: {
          color: colors.text,
          fontSize: fontSizes.body,
          fontWeight: fontWeights.semibold,
        },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      {authenticated ? (
        <>
          <Stack.Screen component={MainTabs} name="MainTabs" options={{ headerShown: false }} />
          <Stack.Screen
            component={ClubDetailsScreen}
            name="ClubDetails"
            options={{ title: 'Club' }}
          />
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
        </>
      ) : (
        <Stack.Screen component={AuthStack} name="AuthStack" options={{ headerShown: false }} />
      )}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center' },
});
