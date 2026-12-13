import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { useRef } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import Constants from 'expo-constants';
import { Feather } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { ScreenContainer } from '../../../components/ScreenContainer';
import { logout } from '../../auth/authThunks';
import { selectAuthUser, selectLogoutPending } from '../../auth/selectors';
import type { RootStackParamList } from '../../../navigation/types';
import { colors, fontSizes, fontWeights, radii, spacing, touchTargets } from '../../../theme';
import { ProfileHeader } from '../components/ProfileHeader';
import { SettingsRow } from '../components/SettingsRow';
import { SettingsSection } from '../components/SettingsSection';

type Navigation = NativeStackNavigationProp<RootStackParamList>;

export function SettingsScreen() {
  const navigation = useNavigation<Navigation>();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectAuthUser);
  const logoutPending = useAppSelector(selectLogoutPending);
  const logoutInProgress = useRef(false);
  const version = Constants.expoConfig?.version?.trim() || 'Unavailable';

  const performLogout = async () => {
    if (logoutInProgress.current || logoutPending) return;
    logoutInProgress.current = true;
    try {
      await dispatch(logout()).unwrap();
    } catch {
      Alert.alert('Unable to log out', 'Secure tokens could not be deleted. Please try again.');
    } finally {
      logoutInProgress.current = false;
    }
  };

  const confirmLogout = () => {
    if (logoutInProgress.current || logoutPending) return;
    Alert.alert('Log out of SoccerScore?', 'Your secure session tokens will be deleted.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => void performLogout() },
    ]);
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={styles.pageTitle}>
          Settings
        </Text>
        <SettingsSection title="Profile" icon="user">
          <ProfileHeader
            firstName={user?.firstName}
            lastName={user?.lastName}
            username={user?.username}
            email={user?.email}
            imageUrl={user?.image}
          />
        </SettingsSection>

        <SettingsSection title="Account" icon="shield">
          <SettingsRow
            icon="user-check"
            title="Account information"
            description="Your profile is provided by DummyJSON demonstration authentication. Account editing is not available."
          />
          <SettingsRow
            icon="lock"
            title="Privacy and local storage"
            description="Session tokens use secure device storage. Favourites are stored locally for this account and remain on this device after logout."
          />
        </SettingsSection>

        <SettingsSection title="Application" icon="info">
          <SettingsRow
            icon="help-circle"
            title="About SoccerScore"
            description="Features, data attribution, privacy and provider limitations"
            onPress={() => navigation.navigate('About')}
          />
          <SettingsRow icon="tag" title="Application version" description={`Version ${version}`} />
          <SettingsRow
            icon="database"
            title="Data sources"
            description="Football information: TheSportsDB. Demonstration authentication: DummyJSON."
          />
          <SettingsRow
            icon="alert-triangle"
            title="Sports-data limitations"
            description="Free provider data may be incomplete. Match times may not include a confirmed timezone; live score tracking is not provided."
          />
        </SettingsSection>

        <SettingsSection title="Session" icon="log-in">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={logoutPending ? 'Logging out' : 'Log out of SoccerScore'}
            accessibilityState={{ disabled: logoutPending, busy: logoutPending }}
            disabled={logoutPending}
            onPress={confirmLogout}
            style={({ pressed }) => [
              styles.logoutButton,
              pressed && !logoutPending && styles.pressed,
              logoutPending && styles.disabled,
            ]}
          >
            <Feather name="log-out" size={spacing.lg} color={colors.textOnPrimary} />
            <Text style={styles.logoutText}>{logoutPending ? 'Logging out...' : 'Log out'}</Text>
          </Pressable>
        </SettingsSection>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, gap: spacing.lg, paddingBottom: spacing.lg },
  pageTitle: { color: colors.text, fontSize: fontSizes.heading, fontWeight: fontWeights.bold },
  logoutButton: {
    minHeight: touchTargets.comfortable,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    margin: spacing.xs,
    borderRadius: radii.medium,
    backgroundColor: colors.error,
    paddingHorizontal: spacing.md,
  },
  logoutText: {
    color: colors.textOnPrimary,
    fontSize: fontSizes.body,
    fontWeight: fontWeights.bold,
  },
  disabled: { opacity: 0.6 },
  pressed: { opacity: 0.82 },
});
