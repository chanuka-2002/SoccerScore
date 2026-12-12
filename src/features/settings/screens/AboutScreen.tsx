import Constants from 'expo-constants';
import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ErrorState } from '../../../components/ErrorState';
import { ScreenContainer } from '../../../components/ScreenContainer';
import { websiteUrl } from '../../../utils/websiteUrl';
import { colors, fontSizes, fontWeights, radii, spacing, touchTargets } from '../../../theme';
import { SettingsSection } from '../components/SettingsSection';

type DataSource = 'sportsdb' | 'dummyjson';
const providerUrls: Record<DataSource, string> = {
  sportsdb: 'https://www.thesportsdb.com/',
  dummyjson: 'https://dummyjson.com/',
};

const features = [
  'Football club discovery and progressive league browsing',
  'League information and available standings',
  'Player and partial squad discovery',
  'Upcoming fixtures and recent results',
  'Club, league and player search',
  'Persistent, account-scoped club and player favourites',
];

export function AboutScreen() {
  const [linkError, setLinkError] = useState<string | null>(null);
  const [retrySource, setRetrySource] = useState<DataSource | null>(null);
  const version = Constants.expoConfig?.version?.trim() || 'Unavailable';

  const openProvider = async (source: DataSource) => {
    const safeUrl = websiteUrl(providerUrls[source]);
    setRetrySource(source);
    if (!safeUrl) {
      setLinkError('This provider link is unavailable.');
      return;
    }
    setLinkError(null);
    try {
      await Linking.openURL(safeUrl);
    } catch {
      setLinkError(
        'The provider website could not be opened. Check your connection and try again.',
      );
    }
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.identity}>
          <View style={styles.appIcon}>
            <Feather name="target" size={spacing.xl} color={colors.textOnPrimary} />
          </View>
          <Text accessibilityRole="header" style={styles.appName}>
            SoccerScore
          </Text>
          <Text style={styles.version}>Version {version}</Text>
          <Text style={styles.description}>
            SoccerScore is a football discovery application that allows users to explore clubs,
            leagues, players, fixtures and results, and save their favourite clubs and players.
          </Text>
        </View>

        <SettingsSection title="Features" icon="grid">
          <View style={styles.list}>
            {features.map((feature) => (
              <Bullet key={feature} text={feature} />
            ))}
          </View>
        </SettingsSection>

        <SettingsSection title="Academic project" icon="book-open">
          <Text style={styles.paragraph}>Developed as an individual academic project.</Text>
          <Text style={styles.paragraph}>IN3210 - Mobile Applications Development</Text>
          <Text style={styles.paragraph}>University of Moratuwa</Text>
        </SettingsSection>

        <SettingsSection title="Data sources and attribution" icon="globe">
          <Text style={styles.paragraph}>
            Football clubs, leagues, players, fixtures, results and standings are provided by
            TheSportsDB.
          </Text>
          <ProviderLink label="Visit TheSportsDB" onPress={() => void openProvider('sportsdb')} />
          <Text style={styles.paragraph}>
            Demonstration authentication and simulated registration are provided by DummyJSON.
          </Text>
          <ProviderLink label="Visit DummyJSON" onPress={() => void openProvider('dummyjson')} />
          {linkError ? (
            <ErrorState
              message={linkError}
              onRetry={retrySource ? () => void openProvider(retrySource) : undefined}
            />
          ) : null}
        </SettingsSection>

        <SettingsSection title="Data limitations" icon="alert-circle">
          <Text style={styles.paragraph}>
            Sports information comes from an external provider. Free responses may include
            incomplete club, player, fixture and standings information.
          </Text>
          <Text style={styles.paragraph}>
            Some match times have no confirmed timezone. SoccerScore does not provide real-time live
            score tracking.
          </Text>
          <Text style={styles.paragraph}>
            DummyJSON registration is simulated. Newly registered credentials are not persistent
            accounts and cannot be used to log in later.
          </Text>
        </SettingsSection>

        <SettingsSection title="Privacy and local storage" icon="lock">
          <Text style={styles.paragraph}>
            Authentication tokens are stored using secure device storage. Logging out clears the
            active session.
          </Text>
          <Text style={styles.paragraph}>
            Club and player favourites are stored locally on this device and associated with the
            signed-in account. They remain available when that account signs in again on this
            device; favourites are not synchronized across devices.
          </Text>
          <Text style={styles.paragraph}>
            SoccerScore uses DummyJSON demonstration authentication and does not operate a
            production authentication backend.
          </Text>
        </SettingsSection>
      </ScrollView>
    </ScreenContainer>
  );
}

function Bullet({ text }: { text: string }) {
  return (
    <View style={styles.bullet}>
      <Feather name="check" size={spacing.md} color={colors.primary} />
      <Text style={styles.paragraph}>{text}</Text>
    </View>
  );
}

function ProviderLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.providerLink, pressed && styles.pressed]}
    >
      <Text style={styles.providerText}>{label}</Text>
      <Feather name="external-link" size={spacing.md} color={colors.primary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, gap: spacing.lg, paddingBottom: spacing.xl },
  identity: {
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radii.large,
    backgroundColor: colors.surface,
  },
  appIcon: {
    width: spacing.xxl * 1.25,
    height: spacing.xxl * 1.25,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryDark,
  },
  appName: { color: colors.text, fontSize: fontSizes.heading, fontWeight: fontWeights.bold },
  version: { color: colors.textMuted, fontSize: fontSizes.bodySmall },
  description: {
    color: colors.text,
    fontSize: fontSizes.body,
    lineHeight: fontSizes.body + spacing.sm,
    textAlign: 'center',
  },
  list: { gap: spacing.sm, padding: spacing.md },
  bullet: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  paragraph: {
    flex: 1,
    color: colors.text,
    fontSize: fontSizes.bodySmall,
    lineHeight: fontSizes.bodySmall + spacing.xs,
    paddingHorizontal: spacing.md,
  },
  providerLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    alignSelf: 'flex-start',
    minHeight: touchTargets.minimum,
    marginHorizontal: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  providerText: {
    color: colors.primary,
    fontSize: fontSizes.bodySmall,
    fontWeight: fontWeights.semibold,
  },
  pressed: { opacity: 0.72 },
});
