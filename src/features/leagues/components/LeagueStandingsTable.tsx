import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, fontSizes, fontWeights, spacing, touchTargets } from '../../../theme';
import type { LeagueStanding } from '../types';

const columns: { label: string; key: keyof LeagueStanding; width: number }[] = [
  { label: 'Rank', key: 'rank', width: 52 },
  { label: 'Club', key: 'clubName', width: 190 },
  { label: 'P', key: 'played', width: 48 },
  { label: 'W', key: 'wins', width: 48 },
  { label: 'D', key: 'draws', width: 48 },
  { label: 'L', key: 'losses', width: 48 },
  { label: 'GD', key: 'goalDifference', width: 56 },
  { label: 'Pts', key: 'points', width: 56 },
];

export function LeagueStandingsTable({
  standings,
  onClubPress,
}: {
  standings: readonly LeagueStanding[];
  onClubPress: (clubId: string) => void;
}) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator accessibilityLabel="Standings table">
      <View>
        <View accessibilityRole="header" style={[styles.row, styles.header]}>
          {columns.map((column) => (
            <Text
              key={column.key}
              style={[styles.cell, styles.headerText, { width: column.width }]}
            >
              {column.label}
            </Text>
          ))}
        </View>
        {standings.map((standing) => (
          <Pressable
            key={standing.clubId}
            accessibilityRole="button"
            accessibilityLabel={`${standing.rank}. ${standing.clubName}, ${display(standing.points)} points. Open club details.`}
            onPress={() => onClubPress(standing.clubId)}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            {columns.map((column) => {
              const value = standing[column.key];
              const content = column.key === 'clubName' ? standing.clubName : display(value);
              return (
                <Text
                  key={column.key}
                  style={[styles.cell, { width: column.width }]}
                  numberOfLines={1}
                >
                  {content}
                </Text>
              );
            })}
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

function display(value: LeagueStanding[keyof LeagueStanding]): string {
  return typeof value === 'number' ? String(value) : '—';
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: touchTargets.minimum,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  header: { backgroundColor: colors.surfaceSubtle },
  cell: { color: colors.text, paddingHorizontal: spacing.xs, fontSize: fontSizes.caption },
  headerText: { fontWeight: fontWeights.bold },
  pressed: { backgroundColor: colors.surfaceSubtle },
});
