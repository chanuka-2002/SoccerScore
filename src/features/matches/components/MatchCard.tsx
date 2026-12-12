import { Feather } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fontSizes, fontWeights, radii, spacing, touchTargets } from '../../../theme';
import type { MatchSummary } from '../types';

type Props = { match: MatchSummary; onPress?: (id: string) => void };

export function MatchCard({ match, onPress }: Props) {
  const finished = match.status === 'finished';
  const score =
    finished && match.homeScore !== null && match.awayScore !== null
      ? `${match.homeScore} - ${match.awayScore}`
      : 'VS';
  const content = (
    <>
      <View style={styles.teams}>
        <Team name={match.home.name} badgeUrl={match.home.badgeUrl} />
        <View style={styles.center}>
          <Text style={styles.score}>{score}</Text>
          <Text style={styles.status}>{statusLabel(match.status)}</Text>
        </View>
        <Team name={match.away.name} badgeUrl={match.away.badgeUrl} />
      </View>
      <View style={styles.meta}>
        <Text numberOfLines={1} style={styles.metaText}>
          {match.date ?? 'Date unavailable'}
          {match.time ? ` - ${match.time} provider time (timezone not supplied)` : ''}
        </Text>
        {match.leagueName ? (
          <Text numberOfLines={1} style={styles.metaText}>
            {match.leagueName}
          </Text>
        ) : null}
        {onPress ? (
          <Feather name="chevron-right" size={spacing.lg} color={colors.textMuted} />
        ) : null}
      </View>
    </>
  );
  return onPress ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${match.home.name ?? 'Home team'} vs ${match.away.name ?? 'Away team'}, ${match.date ?? 'date unavailable'}`}
      onPress={() => onPress(match.id)}
      style={styles.card}
    >
      {content}
    </Pressable>
  ) : (
    <View style={styles.card}>{content}</View>
  );
}

function Team({ name, badgeUrl }: { name: string | null; badgeUrl: string | null }) {
  return (
    <View style={styles.team}>
      {badgeUrl ? (
        <Image source={{ uri: badgeUrl }} style={styles.badge} />
      ) : (
        <Feather name="shield" size={spacing.xl} color={colors.textMuted} />
      )}
      <Text numberOfLines={2} style={styles.teamName}>
        {name ?? 'Team unavailable'}
      </Text>
    </View>
  );
}

function statusLabel(status: MatchSummary['status']): string {
  switch (status) {
    case 'scheduled':
      return 'Scheduled';
    case 'finished':
      return 'Finished';
    case 'in_progress':
      return 'In progress';
    case 'postponed':
      return 'Postponed';
    case 'cancelled':
      return 'Cancelled';
    default:
      return 'Status unavailable';
  }
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.medium,
    minHeight: touchTargets.comfortable,
  },
  teams: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  team: { flex: 1, alignItems: 'center', gap: spacing.xs },
  badge: { width: spacing.xxl, height: spacing.xxl, resizeMode: 'contain' },
  teamName: {
    color: colors.text,
    fontSize: fontSizes.bodySmall,
    fontWeight: fontWeights.semibold,
    textAlign: 'center',
  },
  center: { alignItems: 'center', minWidth: spacing.xxl * 2 },
  score: { color: colors.text, fontSize: fontSizes.title, fontWeight: fontWeights.bold },
  status: { color: colors.textMuted, fontSize: fontSizes.caption },
  meta: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  metaText: { flex: 1, color: colors.textMuted, fontSize: fontSizes.caption },
});
