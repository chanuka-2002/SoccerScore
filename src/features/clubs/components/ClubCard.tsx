import { Feather } from '@expo/vector-icons';
import { memo, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { ClubSummary } from '../../../types/football';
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
import { ClubBadge } from './ClubBadge';
import { FavouriteToggle } from '../../favourites/components/FavouriteToggle';

export interface ClubCardProps {
  club: ClubSummary;
  onPress: (id: string) => void;
  /** Reserved sibling slot for a real favourite control in T06; absent in T04. */
  accessory?: ReactNode;
}
export const ClubCard = memo(function ClubCard({ club, onPress, accessory }: ClubCardProps) {
  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`View ${club.name} club details`}
        onPress={() => onPress(club.id)}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}
      >
        <ClubBadge uri={club.badgeUrl} name={club.name} />
        <View style={styles.copy}>
          <Text style={styles.name}>{club.name}</Text>
          <Text style={styles.meta}>{club.league?.name ?? 'League unavailable'}</Text>
          {club.country ? <Text style={styles.meta}>{club.country}</Text> : null}
        </View>
        <Feather name="chevron-right" size={spacing.lg} color={colors.primary} />
      </Pressable>
      {accessory ?? <FavouriteToggle club={club} />}
    </View>
  );
});
const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.medium,
    borderWidth: borders.hairline,
    borderColor: colors.border,
    ...shadows.card,
  },
  main: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    minHeight: touchTargets.comfortable,
  },
  copy: { flex: 1, gap: spacing.xxs },
  name: { color: colors.text, fontSize: fontSizes.subtitle, fontWeight: fontWeights.semibold },
  meta: { color: colors.textMuted, fontSize: fontSizes.bodySmall },
  pressed: { backgroundColor: colors.surfaceSubtle, borderRadius: radii.medium },
});
