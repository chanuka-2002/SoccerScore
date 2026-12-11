import { StyleSheet, Text, View } from 'react-native';

import { colors, fontSizes, spacing } from '../theme';

type EmptyStateProps = { title: string; description?: string };

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {description ? <Text style={styles.description}>{description}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: spacing.xs, padding: spacing.xl },
  title: { color: colors.text, fontSize: fontSizes.subtitle, fontWeight: '600' },
  description: { color: colors.textMuted, fontSize: fontSizes.body, textAlign: 'center' },
});
