import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LoadingIndicator } from './LoadingIndicator';
import { ErrorState } from './ErrorState';
import { colors, fontSizes, radii, spacing, touchTargets } from '../theme';

interface Props {
  loading: boolean;
  error: string | null;
  exhausted: boolean;
  noNewResults: boolean;
  count: number;
  canLoadMore: boolean;
  onRetry: () => void;
  onLoadMore: () => void;
}
export function DiscoveryFooter({
  loading,
  error,
  exhausted,
  noNewResults,
  count,
  canLoadMore,
  onRetry,
  onLoadMore,
}: Props) {
  return (
    <View style={styles.footer}>
      <Text accessibilityLiveRegion="polite" style={styles.text}>
        {count} clubs loaded
      </Text>
      {loading ? (
        <LoadingIndicator label="Loading more clubs…" />
      ) : error ? (
        <ErrorState message={error} onRetry={onRetry} />
      ) : (
        <>
          {exhausted ? (
            <Text style={styles.text}>
              End of available clubs. Provider coverage is incomplete.
            </Text>
          ) : noNewResults ? (
            <Text style={styles.text}>No additional clubs in the last league response.</Text>
          ) : null}
          {canLoadMore ? (
            <Pressable accessibilityRole="button" onPress={onLoadMore} style={styles.button}>
              <Text style={styles.buttonText}>Load next league</Text>
            </Pressable>
          ) : null}
        </>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  footer: { paddingVertical: spacing.lg, gap: spacing.md, alignItems: 'center' },
  text: { color: colors.textMuted, fontSize: fontSizes.bodySmall, textAlign: 'center' },
  button: {
    backgroundColor: colors.primaryDark,
    borderRadius: radii.medium,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    minHeight: touchTargets.minimum,
    justifyContent: 'center',
  },
  buttonText: { color: colors.textOnPrimary, fontSize: fontSizes.body },
});
