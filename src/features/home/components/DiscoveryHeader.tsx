import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ClubCard } from '../../clubs/components/ClubCard';
import { discoveryLeagues } from '../../clubs/leagues';
import type { DiscoverySelection } from '../../clubs/progressiveDiscovery';
import type { ClubSummary } from '../../../types/football';
import { colors, fontSizes, fontWeights, radii, spacing, touchTargets } from '../../../theme';
import { useAppSelector } from '../../../app/hooks';
import { selectCachedConfiguredLeagues } from '../../leagues/cachedLeagueCatalogue';
import { LeagueCard } from '../../leagues/components/LeagueCard';
import { useGetLeagueMatchesQuery, sportsErrorMessage } from '../../../services/sportsApi';
import { MatchCard } from '../../matches/components/MatchCard';
import { ErrorState } from '../../../components/ErrorState';
import { LoadingIndicator } from '../../../components/LoadingIndicator';
import type { MatchMode } from '../../matches/types';

type Props = {
  firstName: string;
  selected: DiscoverySelection;
  onSelect: (league: DiscoverySelection) => void;
  featured: ClubSummary[];
  onClubPress: (id: string) => void;
  onLeaguePress: (id: string) => void;
  onMatchPress: (id: string) => void;
  onViewMatches: (mode: MatchMode, leagueId: string) => void;
};
export function DiscoveryHeader({
  firstName,
  selected,
  onSelect,
  featured,
  onClubPress,
  onLeaguePress,
  onMatchPress,
  onViewMatches,
}: Props) {
  const leagues = useAppSelector(selectCachedConfiguredLeagues);
  const currentLeague =
    discoveryLeagues.find((league) => league.query === selected) ?? discoveryLeagues[0];
  const upcoming = useGetLeagueMatchesQuery({ leagueId: currentLeague.id, mode: 'upcoming' });
  const results = useGetLeagueMatchesQuery({ leagueId: currentLeague.id, mode: 'results' });
  return (
    <View style={styles.sections}>
      <View style={styles.hero}>
        <Feather name="globe" size={spacing.xl} color={colors.accent} />
        <Text style={styles.brand}>SOCCERSCORE</Text>
        <Text style={styles.welcome}>Welcome, {firstName}</Text>
        <Text style={styles.intro}>Discover the clubs. Explore their stories.</Text>
      </View>
      <Text accessibilityRole="header" style={styles.heading}>
        Browse leagues
      </Text>
      <View style={styles.leagueCards}>
        {leagues.map((league) => (
          <LeagueCard key={league.id} league={league} onPress={onLeaguePress} />
        ))}
      </View>
      <MatchPreview
        title="Upcoming"
        mode="upcoming"
        leagueId={currentLeague.id}
        leagueName={currentLeague.name}
        data={upcoming.currentData}
        error={upcoming.error}
        loading={upcoming.isFetching}
        retry={upcoming.refetch}
        onMatchPress={onMatchPress}
        onViewMatches={onViewMatches}
      />
      <MatchPreview
        title="Recent results"
        mode="results"
        leagueId={currentLeague.id}
        leagueName={currentLeague.name}
        data={results.currentData}
        error={results.error}
        loading={results.isFetching}
        retry={results.refetch}
        onMatchPress={onMatchPress}
        onViewMatches={onViewMatches}
      />
      <Text accessibilityRole="header" style={styles.heading}>
        Filter clubs by league
      </Text>
      <View style={styles.leagues}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: selected === 'all' }}
          onPress={() => onSelect('all')}
          style={[styles.chip, selected === 'all' && styles.selected]}
        >
          <Text style={[styles.chipText, selected === 'all' && styles.selectedText]}>
            All Leagues
          </Text>
        </Pressable>
        {discoveryLeagues.map((league) => (
          <Pressable
            key={league.query}
            accessibilityRole="button"
            accessibilityState={{ selected: selected === league.query }}
            onPress={() => onSelect(league.query)}
            style={[styles.chip, selected === league.query && styles.selected]}
          >
            <Text style={[styles.chipText, selected === league.query && styles.selectedText]}>
              {league.name}
            </Text>
          </Pressable>
        ))}
      </View>
      {featured.length ? (
        <>
          <Text accessibilityRole="header" style={styles.heading}>
            Featured clubs
          </Text>
          <Text style={styles.note}>A selection from the first clubs loaded in this feed.</Text>
          {featured.map((club) => (
            <ClubCard key={club.id} club={club} onPress={onClubPress} />
          ))}
        </>
      ) : null}
      <Text accessibilityRole="header" style={styles.heading}>
        Discover clubs
      </Text>
      <Text style={styles.note}>
        TheSportsDB free coverage returns up to 10 clubs per league, not a complete league roster.
      </Text>
    </View>
  );
}

function MatchPreview({
  title,
  mode,
  leagueId,
  leagueName,
  data,
  error,
  loading,
  retry,
  onMatchPress,
  onViewMatches,
}: {
  title: string;
  mode: MatchMode;
  leagueId: string;
  leagueName: string;
  data: import('../../matches/types').MatchSummary[] | undefined;
  error: unknown;
  loading: boolean;
  retry: () => unknown;
  onMatchPress: (id: string) => void;
  onViewMatches: (mode: MatchMode, leagueId: string) => void;
}) {
  return (
    <View style={styles.matchPreview}>
      <View style={styles.matchHeading}>
        <Text accessibilityRole="header" style={styles.heading}>
          {title} · {leagueName}
        </Text>
        <Pressable accessibilityRole="button" onPress={() => onViewMatches(mode, leagueId)}>
          <Text style={styles.viewAll}>View all</Text>
        </Pressable>
      </View>
      {loading && !data ? <LoadingIndicator label={`Loading ${title.toLowerCase()}…`} /> : null}
      {error ? (
        <ErrorState
          message={sportsErrorMessage(error)}
          onRetry={loading ? undefined : () => void retry()}
        />
      ) : null}
      {data?.map((match) => (
        <MatchCard key={match.id} match={match} onPress={onMatchPress} />
      ))}
      {!loading && !error && data?.length === 0 ? (
        <Text style={styles.note}>
          No {title.toLowerCase()} are currently available from the provider.
        </Text>
      ) : null}
    </View>
  );
}
const styles = StyleSheet.create({
  sections: { gap: spacing.md, paddingBottom: spacing.md },
  leagueCards: { gap: spacing.xs },
  hero: {
    backgroundColor: colors.secondary,
    borderRadius: radii.large,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  brand: { color: colors.accent, fontSize: fontSizes.bodySmall, fontWeight: fontWeights.bold },
  welcome: {
    color: colors.textOnPrimary,
    fontSize: fontSizes.heading,
    fontWeight: fontWeights.bold,
  },
  intro: { color: colors.textOnPrimary, fontSize: fontSizes.body },
  heading: { color: colors.text, fontSize: fontSizes.title, fontWeight: fontWeights.bold },
  note: { color: colors.textMuted, fontSize: fontSizes.bodySmall },
  matchPreview: { gap: spacing.sm },
  matchHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  viewAll: {
    color: colors.primary,
    fontSize: fontSizes.bodySmall,
    fontWeight: fontWeights.semibold,
  },
  leagues: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  chip: {
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minHeight: touchTargets.minimum,
    justifyContent: 'center',
  },
  selected: { backgroundColor: colors.primaryDark },
  chipText: { color: colors.text, fontSize: fontSizes.bodySmall, fontWeight: fontWeights.semibold },
  selectedText: { color: colors.textOnPrimary },
});
