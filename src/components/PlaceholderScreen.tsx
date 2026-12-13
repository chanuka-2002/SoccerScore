import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ScreenContainer } from './ScreenContainer';
import { colors, fontSizes, radii, spacing, touchTargets } from '../theme';

export type PlaceholderAction = { label: string; onPress: () => void };

type PlaceholderScreenProps = {
  title: string;
  description: string;
  routeId?: string;
  actions?: PlaceholderAction[];
};

export function PlaceholderScreen({
  title,
  description,
  routeId,
  actions = [],
}: PlaceholderScreenProps) {
  return (
    <ScreenContainer>
      <View style={styles.content}>
        <Text style={styles.eyebrow}>SOCCERSCORE · FOUNDATION</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
        {routeId ? <Text style={styles.routeId}>Route ID: {routeId}</Text> : null}
        {actions.map((action) => (
          <Pressable
            accessibilityRole="button"
            key={action.label}
            onPress={action.onPress}
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}
          >
            <Text style={styles.buttonText}>{action.label}</Text>
          </Pressable>
        ))}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, justifyContent: 'center', gap: spacing.md },
  eyebrow: {
    color: colors.primary,
    fontSize: fontSizes.caption,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  title: { color: colors.text, fontSize: fontSizes.heading, fontWeight: '700' },
  description: { color: colors.textMuted, fontSize: fontSizes.body, lineHeight: 24 },
  routeId: { color: colors.textMuted, fontSize: fontSizes.bodySmall },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: touchTargets.minimum,
    paddingHorizontal: spacing.md,
    borderRadius: radii.medium,
    backgroundColor: colors.primary,
  },
  buttonText: { color: colors.textOnPrimary, fontSize: fontSizes.body, fontWeight: '600' },
  pressed: { opacity: 0.82 },
});
