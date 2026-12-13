import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { colors, fontSizes, radii, spacing, touchTargets } from '../../../theme';

type AuthSubmitButtonProps = { label: string; disabled?: boolean; onPress: () => void };

export function AuthSubmitButton({ label, disabled = false, onPress }: AuthSubmitButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled, busy: disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      {disabled ? <ActivityIndicator color={colors.textOnPrimary} /> : null}
      <Text style={styles.label}>{disabled ? 'Please wait' : label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: touchTargets.comfortable,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.medium,
    backgroundColor: colors.primary,
  },
  label: { color: colors.textOnPrimary, fontSize: fontSizes.body, fontWeight: '700' },
  pressed: { opacity: 0.82 },
  disabled: { backgroundColor: colors.disabled },
});
