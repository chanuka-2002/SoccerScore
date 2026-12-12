import { StyleSheet, Text, View } from 'react-native';

import { colors, fontSizes, fontWeights, radii, spacing } from '../theme';

type BrandLockupProps = {
  compact?: boolean;
  inverse?: boolean;
  tagline?: string;
};

export function BrandLockup({ compact = false, inverse = false, tagline }: BrandLockupProps) {
  return (
    <View accessibilityLabel="SoccerScore" style={styles.row}>
      <View style={[styles.mark, compact && styles.markCompact, inverse && styles.markInverse]}>
        <View style={[styles.ball, inverse && styles.ballInverse]}>
          <View style={styles.seamHorizontal} />
          <View style={styles.seamVertical} />
          <View style={styles.ballCenter} />
        </View>
      </View>
      <View style={styles.copy}>
        <Text
          style={[
            styles.wordmark,
            compact && styles.wordmarkCompact,
            inverse && styles.inverseText,
          ]}
        >
          SoccerScore
        </Text>
        {tagline ? (
          <Text style={[styles.tagline, inverse && styles.inverseMuted]}>{tagline}</Text>
        ) : null}
      </View>
    </View>
  );
}

const markSize = 44;

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  mark: {
    width: markSize,
    height: markSize,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.medium,
    backgroundColor: colors.primary,
  },
  markCompact: { width: 36, height: 36, borderRadius: radii.small },
  markInverse: { backgroundColor: colors.surface },
  ball: {
    width: 25,
    height: 25,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: colors.textOnPrimary,
    borderRadius: radii.pill,
  },
  ballInverse: { borderColor: colors.primary },
  seamHorizontal: {
    position: 'absolute',
    top: 11,
    left: -2,
    right: -2,
    height: 1.5,
    backgroundColor: colors.accent,
  },
  seamVertical: {
    position: 'absolute',
    left: 11,
    top: -2,
    bottom: -2,
    width: 1.5,
    backgroundColor: colors.accent,
  },
  ballCenter: {
    position: 'absolute',
    top: 8,
    left: 8,
    width: 6,
    height: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.accent,
  },
  copy: { gap: spacing.xxs },
  wordmark: { color: colors.primary, fontSize: fontSizes.subtitle, fontWeight: fontWeights.bold },
  wordmarkCompact: { fontSize: fontSizes.body },
  tagline: {
    color: colors.textMuted,
    fontSize: fontSizes.caption,
    fontWeight: fontWeights.medium,
    letterSpacing: 0.35,
  },
  inverseText: { color: colors.textOnPrimary },
  inverseMuted: { color: colors.textOnDarkMuted },
});
