import { Feather } from '@expo/vector-icons';
import { Image, StyleSheet, View } from 'react-native';
import { borders, colors, spacing } from '../../../theme';
import { useState } from 'react';

export function PlayerAvatar({
  uri,
  size = 56,
  accessibilityLabel = 'Player photo',
}: {
  uri: string | null;
  size?: number;
  accessibilityLabel?: string;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="image"
      style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}
    >
      {uri && !failed ? (
        <Image
          source={{ uri }}
          onError={() => setFailed(true)}
          resizeMode="cover"
          style={styles.image}
        />
      ) : (
        <Feather name="user" size={spacing.xl} color={colors.primary} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: colors.surfaceSubtle,
    borderWidth: borders.hairline,
    borderColor: colors.border,
  },
  image: { width: '100%', height: '100%' },
});
