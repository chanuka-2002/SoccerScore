import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fontSizes, iconSizes, radii, spacing, touchTargets } from '../theme';

type ErrorStateProps = {
  message: string;
  onRetry?: () => void;
};

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <View accessibilityRole="alert" style={styles.container}>
      <View style={styles.copy}>
        <Feather color={colors.error} name="alert-circle" size={iconSizes.large} />
        <Text style={styles.message}>{message}</Text>
      </View>
      {onRetry ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Retry"
          onPress={onRetry}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Text style={styles.buttonText}>Try again</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.medium,
    borderWidth: 1,
    borderColor: colors.errorBorder,
    backgroundColor: colors.errorSurface,
  },
  copy: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  message: { flex: 1, color: colors.error, fontSize: fontSizes.bodySmall, lineHeight: 21 },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: touchTargets.minimum,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.medium,
    alignSelf: 'flex-start',
    backgroundColor: colors.primary,
  },
  buttonText: { color: colors.textOnPrimary, fontSize: fontSizes.body, fontWeight: '600' },
  pressed: { opacity: 0.8 },
});
