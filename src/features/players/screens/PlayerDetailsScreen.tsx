import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ScreenContainer } from '../../../components/ScreenContainer';
import { EmptyState } from '../../../components/EmptyState';
import { ErrorState } from '../../../components/ErrorState';
import { LoadingIndicator } from '../../../components/LoadingIndicator';
import { useGetPlayerDetailsQuery, sportsErrorMessage } from '../../../services/sportsApi';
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
import { PlayerAvatar } from '../components/PlayerAvatar';
import { PlayerFavouriteToggle } from '../../favourites/components/PlayerFavouriteToggle';
import { classifyPlayerRole, playerRoleLabel } from '../playerMappers';

type Props = NativeStackScreenProps<RootStackParamList, 'PlayerDetails'>;
type Navigation = NavigationProp<RootStackParamList>;

export function PlayerDetailsScreen({ route }: Props) {
  const navigation = useNavigation<Navigation>();
  const {
    currentData: player,
    error,
    isFetching,
    refetch,
  } = useGetPlayerDetailsQuery(route.params.playerId);
  const age = player?.age ?? null;
  const clubRoute =
    player?.currentClub?.id && /^\d+$/.test(player.currentClub.id)
      ? { clubId: player.currentClub.id }
      : null;
  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.content}>
        {isFetching ? <LoadingIndicator label="Loading player details…" /> : null}
        {error ? (
          <ErrorState
            message={sportsErrorMessage(error)}
            onRetry={isFetching ? undefined : () => void refetch()}
          />
        ) : null}
        {player ? (
          <>
            <View style={styles.hero}>
              <PlayerAvatar
                uri={player.imageUrl}
                size={112}
                accessibilityLabel={`${player.name} photo`}
              />
              <Text accessibilityRole="header" style={styles.title}>
                {player.name}
              </Text>
              {classifyPlayerRole(player.role) === 'active-player' ? (
                <PlayerFavouriteToggle player={player} />
              ) : null}
            </View>
            <Info title="Provider role classification" value={playerRoleLabel(player.role)} />
            <Info title="Nationality" value={player.nationality} />
            <Info title="Date of birth" value={player.dateOfBirth} />
            <Info title="Age" value={age === null ? null : `${age}`} />
            <Info title="Position" value={player.position} />
            <Info title="Shirt number" value={player.shirtNumber} />
            {clubRoute ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => navigation.navigate('ClubDetails', clubRoute)}
                style={styles.clubLink}
              >
                <View style={styles.copy}>
                  <Text style={styles.heading}>Current club</Text>
                  <Text style={styles.body}>{player.currentClub?.name ?? 'View club details'}</Text>
                </View>
                <Feather name="chevron-right" size={spacing.lg} color={colors.primary} />
              </Pressable>
            ) : (
              <Info title="Current club" value={player.currentClub?.name ?? null} />
            )}
            <View style={styles.section}>
              <Text accessibilityRole="header" style={styles.heading}>
                Biography
              </Text>
              <Text style={styles.body}>
                {player.biography ?? 'Player biography is unavailable from the provider.'}
              </Text>
            </View>
            <Info title="Height" value={player.height} />
            <Info title="Weight" value={player.weight} />
            <Text style={styles.source}>Player information supplied by TheSportsDB.</Text>
          </>
        ) : !isFetching && !error ? (
          <EmptyState
            title="Player unavailable"
            description="No matching player was returned by the provider."
          />
        ) : null}
      </ScrollView>
    </ScreenContainer>
  );
}

function Info({ title, value }: { title: string; value: string | null }) {
  return (
    <View style={styles.section}>
      <Text style={styles.heading}>{title}</Text>
      <Text style={styles.body}>{value ?? `${title} unavailable.`}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md, paddingBottom: spacing.lg },
  hero: {
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radii.large,
    borderWidth: borders.hairline,
    borderColor: colors.border,
    ...shadows.card,
  },
  title: {
    color: colors.text,
    fontSize: fontSizes.heading,
    fontWeight: fontWeights.bold,
    textAlign: 'center',
  },
  section: {
    gap: spacing.xs,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.medium,
    borderWidth: borders.hairline,
    borderColor: colors.border,
    ...shadows.card,
  },
  heading: { color: colors.text, fontSize: fontSizes.title, fontWeight: fontWeights.semibold },
  body: { color: colors.text, fontSize: fontSizes.body, lineHeight: fontSizes.body + spacing.xs },
  source: { color: colors.textMuted, fontSize: fontSizes.caption },
  clubLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    minHeight: touchTargets.comfortable,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.medium,
    borderWidth: borders.hairline,
    borderColor: colors.border,
    ...shadows.card,
  },
  copy: { flex: 1, gap: spacing.xs },
});
