import type {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';

import { useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ScreenContainer } from '../../../components/ScreenContainer';
import { ErrorState } from '../../../components/ErrorState';
import { EmptyState } from '../../../components/EmptyState';
import { LoadingIndicator } from '../../../components/LoadingIndicator';
import {
  useGetClubDetailsQuery,
  useGetClubMatchesQuery,
  useGetPlayersByClubQuery,
  sportsErrorMessage,
} from '../../../services/sportsApi';
import { ClubBadge } from '../components/ClubBadge';
import { websiteUrl } from '../../../utils/websiteUrl';
import { FavouriteToggle } from '../../favourites/components/FavouriteToggle';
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
import type { RootStackParamList } from '../../../navigation/types';
import { PlayerCard } from '../../players/components/PlayerCard';
import { splitSquadRecords } from '../../players/playerMappers';
import { MatchCard } from '../../matches/components/MatchCard';
import type { MatchMode } from '../../matches/types';

type Props = NativeStackScreenProps<RootStackParamList, 'ClubDetails'>;
type Navigation = NativeStackNavigationProp<RootStackParamList>;

export function ClubDetailsScreen({ route }: Props) {
  const navigation = useNavigation<Navigation>();
  const {
    currentData: club,
    error,
    isFetching,
    refetch,
  } = useGetClubDetailsQuery(route.params.clubId);
  const leagueId = club?.league?.id;
  const {
    currentData: squad,
    error: squadError,
    isFetching: isSquadFetching,
    refetch: refetchSquad,
  } = useGetPlayersByClubQuery(route.params.clubId);
  const leagueLink = typeof leagueId === 'string' && /^\d+$/.test(leagueId) ? { leagueId } : null;
  const { activePlayers: confirmedPlayers, otherRecords: otherSquadRecords } = splitSquadRecords(
    squad ?? [],
  );
  const [linkError, setLinkError] = useState<string | null>(null);
  const [matchSection, setMatchSection] = useState<MatchMode | null>(null);
  const clubMatches = useGetClubMatchesQuery(
    { clubId: route.params.clubId, mode: matchSection ?? 'upcoming' },
    { skip: matchSection === null },
  );
  const openWebsite = async () => {
    const url = websiteUrl(club?.website);
    if (!url) return;
    setLinkError(null);
    try {
      await Linking.openURL(url);
    } catch {
      setLinkError('This website could not be opened. Please try again.');
    }
  };
  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.content}>
        {isFetching ? <LoadingIndicator label="Loading club details…" /> : null}
        {error ? (
          <ErrorState
            message={sportsErrorMessage(error)}
            onRetry={isFetching ? undefined : () => void refetch()}
          />
        ) : null}
        {club ? (
          <>
            <View style={styles.hero}>
              <ClubBadge uri={club.badgeUrl} name={club.name} />
              <Text accessibilityRole="header" style={styles.title}>
                {club.name}
              </Text>
              <Text style={styles.body}>{club.country ?? 'Country unavailable'}</Text>
              {leagueLink ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`View ${club.league?.name ?? 'league'} details`}
                  onPress={() => navigation.navigate('LeagueDetails', leagueLink)}
                  style={styles.leagueLink}
                >
                  <Text style={styles.linkText}>{club.league?.name ?? 'View league details'}</Text>
                  <Feather name="chevron-right" size={spacing.lg} color={colors.primary} />
                </Pressable>
              ) : (
                <Text style={styles.body}>{club.league?.name ?? 'League unavailable'}</Text>
              )}
              <Text style={styles.body}>Founded: {club.foundedYear ?? 'Unavailable'}</Text>
              <FavouriteToggle club={club} />
            </View>
            <Section
              title="Club history"
              text={club.description ?? 'Club history is unavailable from the provider.'}
            />
            <Section title="Stadium" text={club.stadium ?? 'Stadium information unavailable.'} />
            <Section title="Location" text={club.location ?? 'Location unavailable.'} />
            <View style={styles.squad}>
              <Text accessibilityRole="header" style={styles.heading}>
                Fixtures and results
              </Text>
              <View style={styles.matchTabs}>
                {(['upcoming', 'results'] as const).map((mode) => (
                  <Pressable
                    key={mode}
                    accessibilityRole="button"
                    accessibilityState={{ selected: matchSection === mode }}
                    onPress={() => setMatchSection(matchSection === mode ? null : mode)}
                    style={[styles.matchTab, matchSection === mode && styles.matchTabSelected]}
                  >
                    <Text
                      style={[
                        styles.matchTabText,
                        matchSection === mode && styles.matchTabTextSelected,
                      ]}
                    >
                      {mode === 'upcoming' ? 'Upcoming' : 'Results'}
                    </Text>
                  </Pressable>
                ))}
              </View>
              {matchSection ? (
                <>
                  {clubMatches.isFetching ? (
                    <LoadingIndicator label="Loading club events…" />
                  ) : null}
                  {clubMatches.error ? (
                    <ErrorState
                      message={sportsErrorMessage(clubMatches.error)}
                      onRetry={
                        clubMatches.isFetching ? undefined : () => void clubMatches.refetch()
                      }
                    />
                  ) : null}
                  {clubMatches.currentData?.map((match) => (
                    <MatchCard
                      key={match.id}
                      match={match}
                      onPress={(matchId) => navigation.navigate('MatchDetails', { matchId })}
                    />
                  ))}
                  {!clubMatches.isFetching &&
                  !clubMatches.error &&
                  !clubMatches.currentData?.length ? (
                    <EmptyState
                      title="No event available"
                      description="The provider returned no event for this club and selection."
                    />
                  ) : null}
                  <Text style={styles.source}>
                    The free endpoint returns at most one event per request.
                  </Text>
                </>
              ) : null}
            </View>
            <View style={styles.squad}>
              <Text accessibilityRole="header" style={styles.heading}>
                Available players
              </Text>
              {isSquadFetching ? (
                <LoadingIndicator label="Loading available squad records…" />
              ) : null}
              {squadError ? (
                <ErrorState
                  message={sportsErrorMessage(squadError)}
                  onRetry={isSquadFetching ? undefined : () => void refetchSquad()}
                />
              ) : null}
              {!isSquadFetching && !squadError && !confirmedPlayers.length ? (
                <EmptyState
                  title="No confirmed active players"
                  description="The provider did not identify any returned record as an active player."
                />
              ) : null}
              {!isSquadFetching && !squadError
                ? confirmedPlayers.map((player) => (
                    <PlayerCard
                      key={player.id}
                      player={player}
                      onPress={(playerId) => navigation.navigate('PlayerDetails', { playerId })}
                    />
                  ))
                : null}
              {!isSquadFetching && !squadError && otherSquadRecords.length ? (
                <>
                  <Text accessibilityRole="header" style={styles.heading}>
                    Other or unclassified squad records
                  </Text>
                  <Text style={styles.body}>
                    These records are not presented as active players because the provider status is
                    staff-related or missing/unrecognized.
                  </Text>
                  {otherSquadRecords.map((record) => (
                    <PlayerCard
                      key={record.id}
                      player={record}
                      onPress={(playerId) => navigation.navigate('PlayerDetails', { playerId })}
                    />
                  ))}
                </>
              ) : null}
              <Text style={styles.source}>
                The free provider response may include only a partial squad. Only records explicitly
                marked Active are listed as players; provider coverage and other role labels are
                incomplete.
              </Text>
            </View>
            {club.website ? (
              <Pressable
                accessibilityRole="link"
                accessibilityLabel={`Open ${club.name} official website`}
                onPress={() => void openWebsite()}
                style={styles.link}
              >
                <Text style={styles.linkText}>Official website</Text>
                <Feather name="external-link" size={spacing.lg} color={colors.textOnPrimary} />
              </Pressable>
            ) : (
              <Text style={styles.body}>Official website unavailable.</Text>
            )}
            {linkError ? (
              <ErrorState message={linkError} onRetry={() => void openWebsite()} />
            ) : null}
            <Text style={styles.source}>Club information supplied by TheSportsDB.</Text>
          </>
        ) : !isFetching && !error ? (
          <EmptyState
            title="Club unavailable"
            description="No matching club was returned by the provider."
          />
        ) : null}
      </ScrollView>
    </ScreenContainer>
  );
}
function Section({ title, text }: { title: string; text: string }) {
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.heading}>
        {title}
      </Text>
      <Text style={styles.body}>{text}</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  content: { gap: spacing.lg, paddingBottom: spacing.lg },
  hero: {
    backgroundColor: colors.surface,
    borderWidth: borders.hairline,
    borderColor: colors.border,
    borderRadius: radii.large,
    padding: spacing.lg,
    gap: spacing.sm,
    ...shadows.card,
  },
  title: { color: colors.text, fontSize: fontSizes.heading, fontWeight: fontWeights.bold },
  heading: { color: colors.text, fontSize: fontSizes.title, fontWeight: fontWeights.semibold },
  body: { color: colors.text, fontSize: fontSizes.body, lineHeight: fontSizes.body + spacing.xs },
  source: { color: colors.textMuted, fontSize: fontSizes.caption },
  squad: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.large,
    borderWidth: borders.hairline,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  matchTabs: { flexDirection: 'row', gap: spacing.xs },
  matchTab: {
    minHeight: touchTargets.minimum,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSubtle,
  },
  matchTabText: {
    color: colors.text,
    fontSize: fontSizes.bodySmall,
    fontWeight: fontWeights.semibold,
  },
  matchTabSelected: { backgroundColor: colors.primaryDark },
  matchTabTextSelected: { color: colors.textOnPrimary },
  section: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.medium,
    borderWidth: borders.hairline,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    minHeight: touchTargets.comfortable,
    backgroundColor: colors.primaryDark,
    borderRadius: radii.medium,
  },
  linkText: {
    color: colors.textOnPrimary,
    fontSize: fontSizes.body,
    fontWeight: fontWeights.semibold,
  },
  leagueLink: {
    minHeight: touchTargets.minimum,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
});
