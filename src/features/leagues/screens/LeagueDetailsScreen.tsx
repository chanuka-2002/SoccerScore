import type {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useMemo, useState } from 'react';
import {
  FlatList,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ListRenderItem,
} from 'react-native';
import { EmptyState } from '../../../components/EmptyState';
import { ErrorState } from '../../../components/ErrorState';
import { LoadingIndicator } from '../../../components/LoadingIndicator';
import { ScreenContainer } from '../../../components/ScreenContainer';
import { ClubCard } from '../../clubs/components/ClubCard';
import { discoveryLeagues } from '../../clubs/leagues';
import { LeagueBadge } from '../components/LeagueBadge';
import { LeagueStandingsTable } from '../components/LeagueStandingsTable';
import {
  sportsErrorMessage,
  useGetClubsByLeagueQuery,
  useGetLeagueDetailsQuery,
  useGetLeagueSeasonsQuery,
  useGetLeagueStandingsQuery,
  useGetLeagueMatchesQuery,
} from '../../../services/sportsApi';
import {
  borders,
  colors,
  fontSizes,
  fontWeights,
  radii,
  shadows,
  spacing,
  touchTargets,
} from '../../../theme';
import { websiteUrl } from '../../../utils/websiteUrl';
import type { RootStackParamList } from '../../../navigation/types';
import type { LeagueSeason } from '../types';
import type { ClubSummary } from '../../../types/football';
import { MatchCard } from '../../matches/components/MatchCard';
import type { MatchMode } from '../../matches/types';

type Props = NativeStackScreenProps<RootStackParamList, 'LeagueDetails'>;
type Navigation = NativeStackNavigationProp<RootStackParamList>;
type Section = 'about' | 'clubs' | 'standings' | 'fixtures' | 'results';
const sections: { key: Section; label: string }[] = [
  { key: 'about', label: 'About' },
  { key: 'clubs', label: 'Clubs' },
  { key: 'standings', label: 'Standings' },
  { key: 'fixtures', label: 'Fixtures' },
  { key: 'results', label: 'Results' },
];

export function LeagueDetailsScreen({ route }: Props) {
  const navigation = useNavigation<Navigation>();
  const { leagueId } = route.params;
  const [section, setSection] = useState<Section>('about');
  const [selectedSeason, setSelectedSeason] = useState<string | null>(null);
  const [linkError, setLinkError] = useState<string | null>(null);
  const {
    currentData: league,
    error: leagueError,
    isFetching: isLeagueFetching,
    refetch: refetchLeague,
  } = useGetLeagueDetailsQuery(leagueId);
  const isValidLeagueId = /^\d+$/.test(leagueId);
  const {
    currentData: seasonRecords,
    error: seasonsError,
    isFetching: isSeasonsFetching,
    refetch: refetchSeasons,
  } = useGetLeagueSeasonsQuery(leagueId, {
    skip: !isValidLeagueId || !league || section !== 'standings',
  });
  const currentSeason = league?.currentSeason;
  const seasons = useMemo(() => {
    const available = new Map<string, LeagueSeason>();
    if (currentSeason) available.set(currentSeason, { season: currentSeason });
    for (const season of seasonRecords ?? []) {
      if (!available.has(season.season)) available.set(season.season, season);
    }
    return [...available.values()];
  }, [currentSeason, seasonRecords]);
  const season =
    (selectedSeason && seasons.some((item) => item.season === selectedSeason)
      ? selectedSeason
      : null) ??
    league?.currentSeason ??
    seasons[0]?.season ??
    '';
  const {
    currentData: standings,
    error: standingsError,
    isFetching: isStandingsFetching,
    refetch: refetchStandings,
  } = useGetLeagueStandingsQuery(
    { leagueId, season },
    { skip: !isValidLeagueId || !league || section !== 'standings' || !season },
  );
  const configuredLeague = discoveryLeagues.find((item) => item.id === leagueId);
  const clubLeagueQuery = configuredLeague?.query ?? league?.name ?? '';
  const {
    currentData: clubs,
    error: clubsError,
    isFetching: areClubsFetching,
    refetch: refetchClubs,
  } = useGetClubsByLeagueQuery(clubLeagueQuery, {
    skip: !isValidLeagueId || section !== 'clubs' || !clubLeagueQuery,
  });
  const matchMode: MatchMode = section === 'results' ? 'results' : 'upcoming';
  const leagueMatches = useGetLeagueMatchesQuery(
    { leagueId, mode: matchMode },
    {
      skip: !isValidLeagueId || !league || (section !== 'fixtures' && section !== 'results'),
    },
  );

  const openWebsite = async () => {
    const url = websiteUrl(league?.website);
    if (!url) return;
    setLinkError(null);
    try {
      await Linking.openURL(url);
    } catch {
      setLinkError('This website could not be opened. Please try again.');
    }
  };
  const openClub = (clubId: string) => navigation.navigate('ClubDetails', { clubId });
  const openMatch = (matchId: string) => navigation.navigate('MatchDetails', { matchId });
  const renderClub: ListRenderItem<ClubSummary> = ({ item }) => (
    <ClubCard club={item} onPress={openClub} />
  );

  const header = (
    <View style={styles.content}>
      {isLeagueFetching ? <LoadingIndicator label="Loading league details…" /> : null}
      {leagueError ? (
        <ErrorState
          message={sportsErrorMessage(leagueError)}
          onRetry={isLeagueFetching ? undefined : () => void refetchLeague()}
        />
      ) : null}
      {league ? (
        <View style={styles.hero}>
          <LeagueBadge uri={league.logoUrl} name={league.name} />
          <Text accessibilityRole="header" style={styles.title}>
            {league.name}
          </Text>
          <Text style={styles.body}>{league.country ?? 'Country unavailable'}</Text>
          {league.formedYear !== null ? (
            <Text style={styles.body}>Founded: {league.formedYear}</Text>
          ) : null}
        </View>
      ) : !isLeagueFetching && !leagueError ? (
        <EmptyState
          title="League unavailable"
          description="No matching football league was returned by the provider."
        />
      ) : null}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.sectionTabs}
      >
        {sections.map((item) => (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: section === item.key }}
            key={item.key}
            onPress={() => setSection(item.key)}
            style={[styles.sectionTab, section === item.key && styles.selectedTab]}
          >
            <Text style={[styles.sectionTabText, section === item.key && styles.selectedTabText]}>
              {item.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
      {section === 'about' && league ? (
        <>
          <InfoSection
            title="About"
            text={league.description ?? 'A league description is unavailable from the provider.'}
          />
          {league.website ? (
            <Pressable
              accessibilityRole="link"
              accessibilityLabel={`Open ${league.name} official website`}
              onPress={() => void openWebsite()}
              style={styles.website}
            >
              <Text style={styles.websiteText}>Official website</Text>
              <Feather name="external-link" size={spacing.lg} color={colors.textOnPrimary} />
            </Pressable>
          ) : (
            <Text style={styles.body}>Official website unavailable.</Text>
          )}
          {linkError ? <ErrorState message={linkError} onRetry={() => void openWebsite()} /> : null}
          <Text style={styles.disclosure}>League metadata supplied by TheSportsDB.</Text>
        </>
      ) : null}
      {section === 'clubs' ? (
        <>
          <Text accessibilityRole="header" style={styles.heading}>
            Available clubs
          </Text>
          <Text style={styles.disclosure}>
            The free provider response may include only a subset of clubs in this league.
          </Text>
          {areClubsFetching ? <LoadingIndicator label="Loading available clubs…" /> : null}
          {clubsError ? (
            <ErrorState
              message={sportsErrorMessage(clubsError)}
              onRetry={areClubsFetching ? undefined : () => void refetchClubs()}
            />
          ) : null}
        </>
      ) : null}
      {section === 'standings' ? (
        <>
          <Text accessibilityRole="header" style={styles.heading}>
            Available standings
          </Text>
          <Text style={styles.disclosure}>
            TheSportsDB free standings are capped at five rows and may not represent the complete
            table.
          </Text>
          {isSeasonsFetching ? <LoadingIndicator label="Loading available seasons…" /> : null}
          {seasonsError ? (
            <ErrorState
              message={sportsErrorMessage(seasonsError)}
              onRetry={isSeasonsFetching ? undefined : () => void refetchSeasons()}
            />
          ) : null}
          <Text style={styles.disclosure}>
            The free season endpoint is capped at five historical entries; the current season, when
            supplied, comes from league metadata.
          </Text>
          {seasons.length ? (
            <>
              <Text style={styles.seasonLabel}>Season: {season || 'Unavailable'}</Text>
              <ScrollView
                horizontal
                contentContainerStyle={styles.seasonOptions}
                showsHorizontalScrollIndicator={false}
              >
                {seasons.map((item) => (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: season === item.season }}
                    key={item.season}
                    onPress={() => setSelectedSeason(item.season)}
                    style={[styles.seasonChip, season === item.season && styles.selectedTab]}
                  >
                    <Text
                      style={[
                        styles.sectionTabText,
                        season === item.season && styles.selectedTabText,
                      ]}
                    >
                      {item.season}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </>
          ) : null}
          {isStandingsFetching ? <LoadingIndicator label="Loading standings…" /> : null}
          {standingsError ? (
            <ErrorState
              message={sportsErrorMessage(standingsError)}
              onRetry={isStandingsFetching ? undefined : () => void refetchStandings()}
            />
          ) : null}
          {standings?.length ? (
            <LeagueStandingsTable standings={standings} onClubPress={openClub} />
          ) : null}
          {season && !isStandingsFetching && !standingsError && standings?.length === 0 ? (
            <EmptyState
              title="No standings available"
              description={`The provider returned no standings rows for ${season}.`}
            />
          ) : null}
          {!seasons.length && !isSeasonsFetching && !seasonsError ? (
            <EmptyState
              title="Season unavailable"
              description="No season identifiers were returned."
            />
          ) : null}
        </>
      ) : null}
      {section === 'fixtures' || section === 'results' ? (
        <View style={styles.eventList}>
          <Text accessibilityRole="header" style={styles.heading}>
            {section === 'fixtures' ? 'Upcoming fixtures' : 'Recent results'}
          </Text>
          <Text style={styles.disclosure}>
            The free provider returns at most one event per league request. Event coverage may be
            incomplete.
          </Text>
          {leagueMatches.isFetching && !leagueMatches.currentData ? (
            <LoadingIndicator label="Loading league events…" />
          ) : null}
          {leagueMatches.error ? (
            <ErrorState
              message={sportsErrorMessage(leagueMatches.error)}
              onRetry={leagueMatches.isFetching ? undefined : () => void leagueMatches.refetch()}
            />
          ) : null}
          {leagueMatches.currentData?.map((match) => (
            <MatchCard key={match.id} match={match} onPress={openMatch} />
          ))}
          {!leagueMatches.isFetching &&
          !leagueMatches.error &&
          !leagueMatches.currentData?.length ? (
            <EmptyState
              title="No event available"
              description="No usable event was returned for this league selection."
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );

  return (
    <ScreenContainer>
      <FlatList
        data={section === 'clubs' ? (clubs ?? []) : []}
        renderItem={renderClub}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={header}
        ItemSeparatorComponent={Separator}
        ListEmptyComponent={
          section === 'clubs' && !areClubsFetching && !clubsError ? (
            <EmptyState
              title="No available clubs"
              description="The provider returned no usable club records for this league."
            />
          ) : undefined
        }
        ListFooterComponent={
          section === 'clubs' && clubs?.length ? (
            <Text style={styles.disclosure}>
              Showing {clubs.length} available provider records.
            </Text>
          ) : undefined
        }
        contentContainerStyle={styles.listContent}
      />
    </ScreenContainer>
  );
}

function InfoSection({ title, text }: { title: string; text: string }) {
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.heading}>
        {title}
      </Text>
      <Text style={styles.body}>{text}</Text>
    </View>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  listContent: { flexGrow: 1, gap: spacing.sm, paddingBottom: spacing.lg },
  content: { gap: spacing.md, paddingBottom: spacing.md },
  hero: {
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radii.large,
    backgroundColor: colors.surface,
    borderWidth: borders.hairline,
    borderColor: colors.border,
    ...shadows.card,
  },
  title: { color: colors.text, fontSize: fontSizes.heading, fontWeight: fontWeights.bold },
  heading: { color: colors.text, fontSize: fontSizes.title, fontWeight: fontWeights.semibold },
  body: { color: colors.text, fontSize: fontSizes.body, lineHeight: fontSizes.body + spacing.xs },
  section: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.medium,
    borderWidth: borders.hairline,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  sectionTabs: { flexDirection: 'row', gap: spacing.xs },
  eventList: { gap: spacing.sm },
  sectionTab: {
    flex: 1,
    minHeight: touchTargets.minimum,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSubtle,
  },
  selectedTab: { backgroundColor: colors.primaryDark },
  sectionTabText: {
    color: colors.text,
    fontSize: fontSizes.bodySmall,
    fontWeight: fontWeights.semibold,
  },
  selectedTabText: { color: colors.textOnPrimary },
  website: {
    minHeight: touchTargets.comfortable,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.medium,
    backgroundColor: colors.primaryDark,
  },
  websiteText: {
    color: colors.textOnPrimary,
    fontSize: fontSizes.body,
    fontWeight: fontWeights.semibold,
  },
  disclosure: { color: colors.textMuted, fontSize: fontSizes.caption },
  seasonLabel: {
    color: colors.text,
    fontSize: fontSizes.bodySmall,
    fontWeight: fontWeights.semibold,
  },
  seasonOptions: { alignItems: 'center', gap: spacing.xs },
  seasonChip: {
    minHeight: touchTargets.minimum,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSubtle,
  },
  pressed: { backgroundColor: colors.surfaceSubtle },
  separator: { height: spacing.xs },
});
