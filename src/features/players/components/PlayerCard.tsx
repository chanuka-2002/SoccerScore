import { Feather } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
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
import type { PlayerSummary } from '../types';
import { PlayerAvatar } from './PlayerAvatar';
import { PlayerFavouriteToggle } from '../../favourites/components/PlayerFavouriteToggle';

export const PlayerCard = memo(function PlayerCard({
  player,
  onPress,
}: {
  player: PlayerSummary;
  onPress: (id: string) => void;
}) {
  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`View ${player.name} player details`}
        onPress={() => onPress(player.id)}
        style={({ pressed }) => [styles.content, pressed && styles.pressed]}
      >
        <PlayerAvatar uri={player.imageUrl} accessibilityLabel={`${player.name} photo`} />
        <View style={styles.copy}>
          <Text style={styles.name}>{player.name}</Text>
          <Text style={styles.meta}>
            {player.position ?? 'Position unavailable'}
            {player.shirtNumber ? ` · #${player.shirtNumber}` : ''}
            {player.nationality ? ` · ${player.nationality}` : ''}
            {player.currentClub?.name ? ` · ${player.currentClub.name}` : ''}
          </Text>
        </View>
        <Feather name="chevron-right" size={spacing.lg} color={colors.primary} />
      </Pressable>
      <PlayerFavouriteToggle player={player} />
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.medium,
    borderWidth: borders.hairline,
    borderColor: colors.border,
    ...shadows.card,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    minHeight: touchTargets.comfortable,
  },
  copy: { flex: 1, gap: spacing.xxs },
  name: { color: colors.text, fontSize: fontSizes.subtitle, fontWeight: fontWeights.semibold },
  meta: { color: colors.textMuted, fontSize: fontSizes.bodySmall },
  pressed: { opacity: 0.7 },
});
