import { Feather } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  borders,
  colors,
  fontSizes,
  fontWeights,
  radii,
  spacing,
  shadows,
  touchTargets,
} from '../../../theme';
import type { LeagueSummary } from '../types';
import { LeagueBadge } from './LeagueBadge';

export const LeagueCard = memo(function LeagueCard({
  league,
  onPress,
}: {
  league: LeagueSummary;
  onPress: (leagueId: string) => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`View ${league.name} league details`}
      onPress={() => onPress(league.id)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <LeagueBadge uri={league.logoUrl} name={league.name} />
      <View style={styles.copy}>
        <Text style={styles.name}>{league.name}</Text>
        <Text style={styles.country}>{league.country ?? 'Country unavailable'}</Text>
      </View>
      <Feather name="chevron-right" size={spacing.lg} color={colors.primary} />
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    minHeight: touchTargets.comfortable,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.medium,
    borderWidth: borders.hairline,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  pressed: { backgroundColor: colors.surfaceSubtle },
  copy: { flex: 1, gap: spacing.xxs },
  name: { color: colors.text, fontSize: fontSizes.subtitle, fontWeight: fontWeights.semibold },
  country: { color: colors.textMuted, fontSize: fontSizes.bodySmall },
});
