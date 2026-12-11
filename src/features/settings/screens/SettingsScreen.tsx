import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { ScreenContainer } from '../../../components/ScreenContainer';
import { logout } from '../../auth/authThunks';
import { selectAuthUser, selectLogoutPending } from '../../auth/selectors';
import type { RootStackParamList } from '../../../navigation/types';
import { colors, fontSizes, radii, spacing, touchTargets } from '../../../theme';

type Navigation = NativeStackNavigationProp<RootStackParamList>;

export function SettingsScreen() {
  const navigation = useNavigation<Navigation>();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectAuthUser);
  const logoutPending = useAppSelector(selectLogoutPending);

  const performLogout = async () => {
    try {
      await dispatch(logout()).unwrap();
    } catch {
      Alert.alert('Unable to log out', 'Secure tokens could not be deleted. Please try again.');
    }
  };

  const confirmLogout = () => {
    Alert.alert('Log out of SoccerScore?', 'Your secure session tokens will be deleted.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => void performLogout() },
    ]);
  };

  return (
    <ScreenContainer>
      <View style={styles.content}>
        <Text style={styles.title}>Settings</Text>
        <View style={styles.profileCard}>
          <Text style={styles.sectionTitle}>Signed in as</Text>
          <Text style={styles.name}>
            {[user?.firstName, user?.lastName].filter(Boolean).join(' ') || user?.username}
          </Text>
          {user?.username ? <Text style={styles.detail}>@{user.username}</Text> : null}
          {user?.email ? <Text style={styles.detail}>{user.email}</Text> : null}
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('About')}
          style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
        >
          <Text style={styles.secondaryText}>About SoccerScore</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: logoutPending, busy: logoutPending }}
          disabled={logoutPending}
          onPress={confirmLogout}
          style={({ pressed }) => [
            styles.logoutButton,
            pressed && !logoutPending && styles.pressed,
            logoutPending && styles.disabled,
          ]}
        >
          <Text style={styles.logoutText}>{logoutPending ? 'Logging out…' : 'Log out'}</Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, gap: spacing.lg },
  title: { color: colors.text, fontSize: fontSizes.heading, fontWeight: '700' },
  profileCard: {
    gap: spacing.xs,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.large,
    backgroundColor: colors.surface,
  },
  sectionTitle: { color: colors.textMuted, fontSize: fontSizes.bodySmall, fontWeight: '600' },
  name: { color: colors.text, fontSize: fontSizes.subtitle, fontWeight: '700' },
  detail: { color: colors.textMuted, fontSize: fontSizes.bodySmall },
  secondaryButton: {
    minHeight: touchTargets.comfortable,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radii.medium,
    backgroundColor: colors.surfaceSubtle,
  },
  secondaryText: { color: colors.text, fontSize: fontSizes.body, fontWeight: '600' },
  logoutButton: {
    minHeight: touchTargets.comfortable,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radii.medium,
    backgroundColor: colors.error,
  },
  logoutText: { color: colors.textOnPrimary, fontSize: fontSizes.body, fontWeight: '700' },
  disabled: { opacity: 0.6 },
  pressed: { opacity: 0.82 },
});
