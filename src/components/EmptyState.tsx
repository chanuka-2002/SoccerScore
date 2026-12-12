import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fontSizes, iconSizes, radii, spacing } from '../theme';

type EmptyStateProps = { title: string; description?: string };

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <View style={styles.icon}>
        <Feather color={colors.primary} name="inbox" size={iconSizes.feature} />
      </View>
      <Text style={styles.title}>{title}</Text>
      {description ? <Text style={styles.description}>{description}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.xl,
    borderRadius: radii.large,
    backgroundColor: colors.surface,
  },
  icon: {
    width: spacing.xxl,
    height: spacing.xxl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSubtle,
  },
  title: { color: colors.text, fontSize: fontSizes.subtitle, fontWeight: '600' },
  description: { color: colors.textMuted, fontSize: fontSizes.body, textAlign: 'center' },
});
