import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '../../../components/EmptyState';
import { ErrorState } from '../../../components/ErrorState';
import { LoadingIndicator } from '../../../components/LoadingIndicator';
import { ScreenContainer } from '../../../components/ScreenContainer';
import { discoveryLeagues } from '../../clubs/leagues';
import { useGetLeagueMatchesQuery, sportsErrorMessage } from '../../../services/sportsApi';
import { colors, fontSizes, fontWeights, radii, spacing, touchTargets } from '../../../theme';
import type { MainTabParamList, RootStackParamList } from '../../../navigation/types';
import { sortMatches } from '../matchMappers';
import { MatchCard } from '../components/MatchCard';
import type { MatchMode } from '../types';

type Props = BottomTabScreenProps<MainTabParamList, 'Matches'>;
type Navigation = NativeStackNavigationProp<RootStackParamList>;

export function MatchesScreen({ route, navigation: tabNavigation }: Props) {
  const navigation = useNavigation<Navigation>();
  const [localMode, setLocalMode] = useState<MatchMode>('upcoming');
  const [localLeagueId, setLocalLeagueId] = useState<string>(discoveryLeagues[0].id);
  const mode = route.params?.mode ?? localMode;
  const routeLeagueId = route.params?.leagueId;
  const leagueId =
    routeLeagueId && discoveryLeagues.some((league) => league.id === routeLeagueId)
      ? routeLeagueId
      : localLeagueId;
  const { currentData, error, isFetching, refetch } = useGetLeagueMatchesQuery({ leagueId, mode });
  const matches = useMemo(() => sortMatches(currentData ?? [], mode), [currentData, mode]);
  const leagueName =
    discoveryLeagues.find((league) => league.id === leagueId)?.name ?? 'Selected league';
  return (
    <ScreenContainer>
      <FlatList
        data={matches}
        keyExtractor={(match) => match.id}
        renderItem={({ item }) => (
          <MatchCard
            match={item}
            onPress={(matchId) => navigation.navigate('MatchDetails', { matchId })}
          />
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        onRefresh={() => void refetch()}
        refreshing={isFetching && Boolean(currentData)}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text accessibilityRole="header" style={styles.title}>
              Matches & Results
            </Text>
            <Text style={styles.note}>
              The free provider returns at most one event per request for these endpoints.
              Availability is incomplete; no live-score service is claimed.
            </Text>
            <View style={styles.modes}>
              {(['upcoming', 'results'] as const).map((item) => (
                <Pressable
                  key={item}
                  accessibilityRole="button"
                  accessibilityState={{ selected: mode === item }}
                  onPress={() => {
                    setLocalMode(item);
                    if (route.params?.mode) tabNavigation.setParams({ mode: item });
                  }}
                  style={[styles.chip, styles.modeChip, mode === item && styles.selected]}
                >
                  <Text style={[styles.chipText, mode === item && styles.selectedText]}>
                    {item === 'upcoming' ? 'Upcoming' : 'Results'}
                  </Text>
                </Pressable>
              ))}
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.leagues}
            >
              {discoveryLeagues.map((league) => (
                <Pressable
                  key={league.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: leagueId === league.id }}
                  onPress={() => {
                    setLocalLeagueId(league.id);
                    if (route.params?.leagueId) tabNavigation.setParams({ leagueId: league.id });
                  }}
                  style={[styles.chip, leagueId === league.id && styles.selected]}
                >
                  <Text style={[styles.chipText, leagueId === league.id && styles.selectedText]}>
                    {league.name}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
            <Text style={styles.subheading}>
              {leagueName} · {mode === 'upcoming' ? 'Upcoming' : 'Results'}
            </Text>
            {isFetching && !currentData ? <LoadingIndicator label="Loading match data…" /> : null}
            {error ? (
              <ErrorState
                message={sportsErrorMessage(error)}
                onRetry={isFetching ? undefined : () => void refetch()}
              />
            ) : null}
          </View>
        }
        ListEmptyComponent={
          !isFetching && !error ? (
            <EmptyState
              title="No match available"
              description="The provider returned no usable event for this selection. This may reflect the free-tier event limit or incomplete coverage."
            />
          ) : undefined
        }
        contentContainerStyle={styles.content}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingBottom: spacing.lg },
  header: { gap: spacing.md, paddingBottom: spacing.lg },
  title: { color: colors.text, fontSize: fontSizes.heading, fontWeight: fontWeights.bold },
  subheading: { color: colors.text, fontSize: fontSizes.title, fontWeight: fontWeights.semibold },
  note: { color: colors.textMuted, fontSize: fontSizes.bodySmall },
  modes: {
    flexDirection: 'row',
    gap: spacing.xs,
    padding: spacing.xxs,
    borderRadius: radii.large,
    backgroundColor: colors.surfaceSubtle,
  },
  leagues: { gap: spacing.xs },
  chip: {
    alignItems: 'center',
    minHeight: touchTargets.minimum,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modeChip: { flex: 1, borderWidth: 0, backgroundColor: 'transparent' },
  selected: { backgroundColor: colors.primaryDark, borderColor: colors.primaryDark },
  chipText: { color: colors.text, fontSize: fontSizes.bodySmall, fontWeight: fontWeights.semibold },
  selectedText: { color: colors.textOnPrimary },
  separator: { height: spacing.sm },
});
