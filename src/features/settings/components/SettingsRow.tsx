import { Feather } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fontSizes, fontWeights, spacing, touchTargets } from '../../../theme';

type Props = {
  icon: ComponentProps<typeof Feather>['name'];
  title: string;
  description?: string;
  onPress?: () => void;
  accessibilityLabel?: string;
};

export function SettingsRow({ icon, title, description, onPress, accessibilityLabel }: Props) {
  const content = (
    <>
      <Feather name={icon} size={spacing.lg} color={colors.textMuted} />
      <View style={styles.copy}>
        <Text style={styles.title}>{title}</Text>
        {description ? <Text style={styles.description}>{description}</Text> : null}
      </View>
      {onPress ? <Feather name="chevron-right" size={spacing.lg} color={colors.textMuted} /> : null}
    </>
  );
  return onPress ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? `${title}${description ? `, ${description}` : ''}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  ) : (
    <View style={styles.row}>{content}</View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: touchTargets.comfortable,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  copy: { flex: 1, gap: spacing.xxs },
  title: { color: colors.text, fontSize: fontSizes.body, fontWeight: fontWeights.semibold },
  description: {
    color: colors.textMuted,
    fontSize: fontSizes.bodySmall,
    lineHeight: fontSizes.bodySmall + spacing.xs,
  },
  pressed: { backgroundColor: colors.surfaceSubtle },
});
