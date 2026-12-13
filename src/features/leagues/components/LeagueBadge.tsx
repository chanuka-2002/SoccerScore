import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { borders, colors, radii, spacing } from '../../../theme';
import { websiteUrl } from '../../../utils/websiteUrl';

export function LeagueBadge({ uri, name = 'League' }: { uri: string | null; name?: string }) {
  const [failedUri, setFailedUri] = useState<string | null>(null);
  const safeUri = websiteUrl(uri);
  const failed = safeUri !== null && failedUri === safeUri;
  return (
    <View style={styles.container}>
      {safeUri && !failed ? (
        <Image
          accessibilityLabel={`${name} logo`}
          onError={() => setFailedUri(safeUri)}
          resizeMode="contain"
          source={{ uri: safeUri }}
          style={styles.image}
        />
      ) : (
        <Feather name="award" size={spacing.xl} color={colors.primary} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.medium,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: borders.hairline,
    borderColor: colors.border,
    padding: spacing.xs,
  },
  image: { width: '100%', height: '100%' },
});
