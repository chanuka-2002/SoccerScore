import type {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '../../../components/EmptyState';
import { ErrorState } from '../../../components/ErrorState';
import { LoadingIndicator } from '../../../components/LoadingIndicator';
import { ScreenContainer } from '../../../components/ScreenContainer';
import { MatchCard } from '../components/MatchCard';
import { useGetMatchDetailsQuery, sportsErrorMessage } from '../../../services/sportsApi';
import type { RootStackParamList } from '../../../navigation/types';
import {
  borders,
  colors,
  fontSizes,
  fontWeights,
  radii,
  spacing,
  touchTargets,
} from '../../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'MatchDetails'>;
type Navigation = NativeStackNavigationProp<RootStackParamList>;

export function MatchDetailsScreen({ route }: Props) {
  const navigation = useNavigation<Navigation>();
  const {
    currentData: match,
    error,
    isFetching,
    refetch,
  } = useGetMatchDetailsQuery(route.params.matchId);
  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.content}>
        {isFetching ? <LoadingIndicator label="Loading event details…" /> : null}
        {error ? (
          <ErrorState
            message={sportsErrorMessage(error)}
            onRetry={isFetching ? undefined : () => void refetch()}
          />
        ) : null}
        {match ? (
          <>
            <MatchCard match={match} />
            <Text style={styles.heading}>Event information</Text>
            <Info label="Season" value={match.season} />
            <Info label="Round" value={match.round} />
            <Info label="Venue" value={match.venue} />
            <Info label="Country" value={match.country} />
            <Info label="Description" value={match.description} />
            {match.home.id ? (
              <Link
                label={`View ${match.home.name ?? 'home team'}`}
                onPress={() => navigation.navigate('ClubDetails', { clubId: match.home.id! })}
              />
            ) : null}
            {match.away.id ? (
              <Link
                label={`View ${match.away.name ?? 'away team'}`}
                onPress={() => navigation.navigate('ClubDetails', { clubId: match.away.id! })}
              />
            ) : null}
            {match.leagueId ? (
              <Link
                label={`View ${match.leagueName ?? 'league'}`}
                onPress={() => navigation.navigate('LeagueDetails', { leagueId: match.leagueId! })}
              />
            ) : null}
            <Text style={styles.note}>
              Match information is supplied by TheSportsDB. Provider time is shown as returned;
              timezone is not supplied or inferred.
            </Text>
          </>
        ) : !isFetching && !error ? (
          <EmptyState
            title="Event unavailable"
            description="No matching event details were returned by the provider."
          />
        ) : null}
      </ScrollView>
    </ScreenContainer>
  );
}

function Info({ label, value }: { label: string; value: string | null }) {
  return (
    <View style={styles.info}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value ?? 'Unavailable from provider'}</Text>
    </View>
  );
}
function Link({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={styles.link}
    >
      <Text style={styles.linkText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, gap: spacing.md, paddingBottom: spacing.xl },
  heading: { color: colors.text, fontSize: fontSizes.title, fontWeight: fontWeights.bold },
  label: { color: colors.textMuted, fontSize: fontSizes.caption },
  value: { color: colors.text, fontSize: fontSizes.body },
  info: {
    gap: spacing.xs,
    padding: spacing.md,
    borderWidth: borders.hairline,
    borderColor: colors.border,
    borderRadius: radii.small,
    backgroundColor: colors.surface,
  },
  link: { minHeight: touchTargets.minimum, justifyContent: 'center' },
  linkText: { color: colors.primary, fontSize: fontSizes.body, fontWeight: fontWeights.semibold },
  note: { color: colors.textMuted, fontSize: fontSizes.caption },
});
