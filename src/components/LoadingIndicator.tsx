import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { colors, fontSizes, radii, spacing } from '../theme';

type LoadingIndicatorProps = { label?: string };

export function LoadingIndicator({ label = 'Loading' }: LoadingIndicatorProps) {
  return (
    <View accessibilityRole="progressbar" accessibilityLabel={label} style={styles.container}>
      <ActivityIndicator color={colors.primary} size="large" />
      <View style={styles.copy}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.hint}>SoccerScore is fetching the latest available data.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.medium,
    backgroundColor: colors.surface,
  },
  copy: { flex: 1, gap: spacing.xxs },
  label: { color: colors.text, fontSize: fontSizes.body, fontWeight: '600' },
  hint: { color: colors.textMuted, fontSize: fontSizes.caption },
});
