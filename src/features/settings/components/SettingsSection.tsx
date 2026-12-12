import type { ComponentProps, PropsWithChildren } from 'react';
import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fontSizes, fontWeights, radii, shadows, spacing } from '../../../theme';

type Props = PropsWithChildren<{ title: string; icon: ComponentProps<typeof Feather>['name'] }>;

export function SettingsSection({ title, icon, children }: Props) {
  return (
    <View style={styles.section}>
      <View style={styles.heading}>
        <Feather name={icon} size={spacing.md} color={colors.primary} />
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
      </View>
      <View style={styles.rows}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  heading: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  title: { color: colors.text, fontSize: fontSizes.title, fontWeight: fontWeights.bold },
  rows: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.large,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
});
