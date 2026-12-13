import type { ReactNode } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import type { TextInputProps } from 'react-native';

import { colors, fontSizes, radii, spacing, touchTargets } from '../../../theme';

type AuthTextFieldProps = Pick<
  TextInputProps,
  | 'autoCapitalize'
  | 'autoComplete'
  | 'keyboardType'
  | 'onBlur'
  | 'onChangeText'
  | 'placeholder'
  | 'secureTextEntry'
  | 'textContentType'
  | 'value'
> & {
  label: string;
  error?: string;
  accessory?: ReactNode;
};

export function AuthTextField({ label, error, accessory, ...inputProps }: AuthTextFieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputWrap, error ? styles.inputError : null]}>
        <TextInput
          accessibilityLabel={label}
          accessibilityHint={error ? `Error: ${error}` : undefined}
          autoCorrect={false}
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.primary}
          style={styles.input}
          {...inputProps}
        />
        {accessory}
      </View>
      {error ? (
        <Text accessibilityLiveRegion="polite" style={styles.errorText}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.xs },
  label: { color: colors.text, fontSize: fontSizes.bodySmall, fontWeight: '600' },
  inputWrap: {
    minHeight: touchTargets.comfortable,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'solid',
    borderRadius: radii.medium,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
  },
  inputError: { borderColor: colors.error, backgroundColor: colors.errorSurface },
  input: {
    flex: 1,
    minHeight: touchTargets.comfortable,
    color: colors.text,
    fontSize: fontSizes.body,
  },
  errorText: { color: colors.error, fontSize: fontSizes.caption },
});
