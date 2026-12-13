import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

import { FavouritesScreen } from '../features/favourites/screens/FavouritesScreen';
import { HomeScreen } from '../features/home/screens/HomeScreen';
import { MatchesScreen } from '../features/matches/screens/MatchesScreen';
import { SearchScreen } from '../features/search/screens/SearchScreen';
import { SettingsScreen } from '../features/settings/screens/SettingsScreen';
import { colors, fontSizes, spacing, touchTargets } from '../theme';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();
type FeatherIconName = ComponentProps<typeof Feather>['name'];

const icons: Record<keyof MainTabParamList, FeatherIconName> = {
  Home: 'home',
  Search: 'search',
  Matches: 'calendar',
  Favourites: 'heart',
  Settings: 'settings',
};

export function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          minHeight: touchTargets.comfortable + spacing.md,
          paddingBottom: spacing.xs,
          paddingTop: spacing.xs,
          elevation: 8,
          shadowColor: colors.secondary,
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.06,
          shadowRadius: 8,
        },
        tabBarItemStyle: { minHeight: touchTargets.minimum },
        tabBarLabelStyle: { fontSize: fontSizes.caption, fontWeight: '600' },
        tabBarIcon: ({ color, size }) => (
          <Feather color={color} name={icons[route.name]} size={size} />
        ),
      })}
    >
      <Tab.Screen component={HomeScreen} name="Home" />
      <Tab.Screen component={SearchScreen} name="Search" />
      <Tab.Screen component={MatchesScreen} name="Matches" />
      <Tab.Screen component={FavouritesScreen} name="Favourites" />
      <Tab.Screen component={SettingsScreen} name="Settings" />
    </Tab.Navigator>
  );
}
