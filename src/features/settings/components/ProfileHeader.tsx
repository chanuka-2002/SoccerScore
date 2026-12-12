import { useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { Image, StyleSheet, Text, View } from 'react-native';
import { colors, fontSizes, fontWeights, radii, spacing } from '../../../theme';
import { profileDisplayName, profileFieldValue, profileInitials } from '../profileDisplay';
import type { ProfileFields } from '../profileDisplay';

type Props = ProfileFields & { imageUrl?: string | null };

export function ProfileHeader({ firstName, lastName, username, email, imageUrl }: Props) {
  const [imageFailed, setImageFailed] = useState(false);
  const displayName = profileDisplayName({ firstName, lastName, username });
  const initials = profileInitials({ firstName, lastName });
  const safeImageUrl = isHttpsImage(imageUrl) ? imageUrl : null;
  const showImage = safeImageUrl && !imageFailed;
  return (
    <View style={styles.profile}>
      <View style={styles.avatar}>
        {showImage ? (
          <Image
            accessibilityLabel={`${displayName} profile photo`}
            onError={() => setImageFailed(true)}
            source={{ uri: safeImageUrl }}
            style={styles.image}
          />
        ) : initials ? (
          <Text accessibilityLabel={`${displayName} initials`} style={styles.initials}>
            {initials}
          </Text>
        ) : (
          <Feather
            accessibilityLabel="Profile image unavailable"
            name="user"
            size={spacing.xl}
            color={colors.textMuted}
          />
        )}
      </View>
      <View style={styles.details}>
        <Text style={styles.name}>{displayName}</Text>
        <Text style={styles.detail}>
          {username?.trim() ? `@${username.trim()}` : 'Username not provided'}
        </Text>
        <Text style={styles.detail}>{profileFieldValue(email)}</Text>
      </View>
    </View>
  );
}

function isHttpsImage(value: string | null | undefined): value is string {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && Boolean(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
}

const styles = StyleSheet.create({
  profile: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  avatar: {
    width: spacing.xxl * 1.25,
    height: spacing.xxl * 1.25,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: colors.surfaceSubtle,
  },
  image: { width: '100%', height: '100%' },
  initials: { color: colors.primaryDark, fontSize: fontSizes.title, fontWeight: fontWeights.bold },
  details: { flex: 1, gap: spacing.xxs },
  name: { color: colors.text, fontSize: fontSizes.subtitle, fontWeight: fontWeights.bold },
  detail: { color: colors.textMuted, fontSize: fontSizes.bodySmall },
});
