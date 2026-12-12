import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { borders, colors, radii, spacing, touchTargets } from '../../../theme';

export function ClubBadge({ uri, name }: { uri: string | null; name: string }) {
  const [failedUri, setFailedUri] = useState<string | null>(null);
  return (
    <View style={styles.badge}>
      {uri && uri !== failedUri ? (
        <Image
          accessibilityLabel={`${name} badge`}
          source={{ uri }}
          style={styles.image}
          resizeMode="contain"
          onError={() => setFailedUri(uri)}
        />
      ) : (
        <Feather
          name="shield"
          size={spacing.xl}
          color={colors.textMuted}
          accessibilityLabel="Badge unavailable"
        />
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  badge: {
    width: touchTargets.comfortable + spacing.md,
    height: touchTargets.comfortable + spacing.md,
    borderRadius: radii.medium,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: borders.hairline,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: { width: touchTargets.comfortable, height: touchTargets.comfortable },
});
