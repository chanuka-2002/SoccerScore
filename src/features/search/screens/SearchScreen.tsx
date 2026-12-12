import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ListRenderItem,
} from 'react-native';

import { useAppSelector } from '../../../app/hooks';
import { EmptyState } from '../../../components/EmptyState';
import { ErrorState } from '../../../components/ErrorState';
import { LoadingIndicator } from '../../../components/LoadingIndicator';
import { ScreenContainer } from '../../../components/ScreenContainer';
import {
  sportsErrorMessage,
  useGetLeagueDirectoryQuery,
  useSearchClubsQuery,
  useSearchPlayersQuery,
} from '../../../services/sportsApi';
import type { ClubSummary } from '../../../types/football';
import { colors, fontSizes, fontWeights, radii, spacing, touchTargets } from '../../../theme';
import { normalizeSearchText } from '../../../utils/searchText';
import { ClubCard } from '../../clubs/components/ClubCard';
import type { RootStackParamList } from '../../../navigation/types';
import { createDebouncedSearch } from '../debouncedSearch';
import {
  availableCountries,
  filterAndSortClubs,
  initialSearchFilters,
  mergeClubSearchResults,
  resetSearchFilters,
  type SearchLeagueFilter,
  type SearchSortOrder,
} from '../searchFilters';
import { selectCachedClubCatalogue, searchLeagueOptions } from '../cachedClubCatalogue';
import { mergeLeagueCatalogues, searchLeagues } from '../../leagues/leagueCatalogue';
import { selectCachedConfiguredLeagues } from '../../leagues/cachedLeagueCatalogue';
import { LeagueCard } from '../../leagues/components/LeagueCard';
import type { LeagueSummary } from '../../leagues/types';
import type { PlayerSummary } from '../../players/types';
import { PlayerCard } from '../../players/components/PlayerCard';
import {
  mergePlayerResults,
  selectCachedPlayerCatalogue,
} from '../../players/cachedPlayerCatalogue';

type SearchEntity = 'clubs' | 'leagues' | 'players';

type Navigation = NavigationProp<RootStackParamList>;

export function SearchScreen() {
  const navigation = useNavigation<Navigation>();
  const [entity, setEntity] = useState<SearchEntity>('clubs');
  const [query, setQuery] = useState('');
  const normalizedQuery = normalizeSearchText(query);
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [country, setCountry] = useState<string | null>(initialSearchFilters.country);
  const [league, setLeague] = useState<SearchLeagueFilter>(initialSearchFilters.league);
  const [sort, setSort] = useState<SearchSortOrder>(initialSearchFilters.sort);
  const cachedCatalogue = useAppSelector(selectCachedClubCatalogue);
  const cachedPlayers = useAppSelector(selectCachedPlayerCatalogue);
  const cachedConfiguredLeagues = useAppSelector(selectCachedConfiguredLeagues);
  const canSearchRemotely = normalizedQuery.length >= 2;
  const isDebouncing = canSearchRemotely && normalizedQuery !== normalizeSearchText(debouncedQuery);
  const queryArg = isDebouncing ? '' : debouncedQuery;
  const {
    currentData: remoteResults,
    error,
    isFetching,
    refetch,
  } = useSearchClubsQuery(queryArg, {
    skip: entity !== 'clubs' || !canSearchRemotely || isDebouncing,
  });
  const {
    currentData: directory,
    error: directoryError,
    isFetching: isDirectoryFetching,
    refetch: refetchDirectory,
  } = useGetLeagueDirectoryQuery(undefined, { skip: entity !== 'leagues' });
  const {
    currentData: remotePlayers,
    error: playerError,
    isFetching: isPlayerFetching,
    refetch: refetchPlayers,
  } = useSearchPlayersQuery(queryArg, {
    skip: entity !== 'players' || !canSearchRemotely || isDebouncing,
  });

  useEffect(() => {
    const scheduler = createDebouncedSearch(setDebouncedQuery, 400);
    scheduler.update(normalizedQuery);
    return scheduler.dispose;
  }, [normalizedQuery]);

  const candidates = useMemo(
    () =>
      mergeClubSearchResults(normalizedQuery, debouncedQuery, remoteResults ?? [], cachedCatalogue),
    [cachedCatalogue, debouncedQuery, normalizedQuery, remoteResults],
  );
  const countries = useMemo(() => availableCountries(candidates), [candidates]);
  const leagueCatalogue = useMemo(
    () => mergeLeagueCatalogues(directory ?? [], cachedConfiguredLeagues),
    [cachedConfiguredLeagues, directory],
  );
  const leagueResults = useMemo(
    () => searchLeagues(leagueCatalogue, query),
    [leagueCatalogue, query],
  );
  const results = useMemo(
    () => filterAndSortClubs(candidates, { country, league, sort }),
    [candidates, country, league, sort],
  );
  const playerResults = useMemo(
    () => mergePlayerResults(remotePlayers ?? [], cachedPlayers, normalizedQuery),
    [cachedPlayers, normalizedQuery, remotePlayers],
  );
  const openClub = useCallback(
    (clubId: string) => navigation.navigate('ClubDetails', { clubId }),
    [navigation],
  );
  const openLeague = useCallback(
    (leagueId: string) => navigation.navigate('LeagueDetails', { leagueId }),
    [navigation],
  );
  const renderItem = useCallback<ListRenderItem<ClubSummary>>(
    ({ item }) => <ClubCard club={item} onPress={openClub} />,
    [openClub],
  );
  const renderLeague = useCallback<ListRenderItem<LeagueSummary>>(
    ({ item }) => <LeagueCard league={item} onPress={openLeague} />,
    [openLeague],
  );
  const openPlayer = useCallback(
    (playerId: string) => navigation.navigate('PlayerDetails', { playerId }),
    [navigation],
  );
  const renderPlayer = useCallback<ListRenderItem<PlayerSummary>>(
    ({ item }) => <PlayerCard player={item} onPress={openPlayer} />,
    [openPlayer],
  );
  const clearAllFilters = () => {
    const reset = resetSearchFilters();
    setCountry(reset.country);
    setLeague(reset.league);
    setSort(reset.sort);
  };
  const hasFilters = country !== null || league !== 'all' || sort !== 'name-asc';

  const header = (
    <View style={styles.header}>
      <View style={styles.titleRow}>
        <Feather name="search" size={spacing.xl} color={colors.primary} />
        <Text accessibilityRole="header" style={styles.title}>
          Search {entity}
        </Text>
      </View>
      <View style={styles.entityRow}>
        <FilterChip
          label="Clubs"
          selected={entity === 'clubs'}
          onPress={() => setEntity('clubs')}
        />
        <FilterChip
          label="Leagues"
          selected={entity === 'leagues'}
          onPress={() => setEntity('leagues')}
        />
        <FilterChip
          label="Players"
          selected={entity === 'players'}
          onPress={() => setEntity('players')}
        />
      </View>
      <View style={styles.searchBox}>
        <Feather name="search" size={spacing.lg} color={colors.textMuted} />
        <TextInput
          accessibilityLabel={`Search ${entity} by name`}
          autoCapitalize="words"
          autoCorrect={false}
          maxLength={60}
          onChangeText={setQuery}
          placeholder={`Enter a ${entity === 'clubs' ? 'club' : entity === 'players' ? 'player' : 'league'} name`}
          placeholderTextColor={colors.textMuted}
          returnKeyType="search"
          style={styles.input}
          value={query}
        />
        {query.length ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear current search"
            hitSlop={8}
            onPress={() => setQuery('')}
            style={styles.iconButton}
          >
            <Feather name="x-circle" size={spacing.lg} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>
      <Text style={styles.disclosure}>
        {entity === 'clubs'
          ? 'TheSportsDB free name search returns one result per query. Results also include matching clubs already cached from Home; this is not a complete worldwide catalogue.'
          : entity === 'leagues'
            ? 'League search covers five configured leagues plus up to ten entries from the provider free directory. Neither source is a complete league catalogue.'
            : 'Player search uses the provider free name-search response plus matching players in squads already loaded from Club Details. It is not a complete player directory.'}
      </Text>
      {entity === 'clubs' && isDebouncing ? (
        <Text style={styles.inlineStatus}>Waiting to search…</Text>
      ) : null}
      {entity === 'clubs' && !isDebouncing && canSearchRemotely && isFetching ? (
        <LoadingIndicator label="Searching clubs…" />
      ) : null}
      {entity === 'clubs' && error ? (
        <ErrorState
          message={sportsErrorMessage(error)}
          onRetry={isDebouncing || isFetching ? undefined : () => void refetch()}
        />
      ) : null}
      {entity === 'leagues' && isDirectoryFetching ? (
        <LoadingIndicator label="Loading available leagues…" />
      ) : null}
      {entity === 'leagues' && directoryError ? (
        <ErrorState
          message={sportsErrorMessage(directoryError)}
          onRetry={isDirectoryFetching ? undefined : () => void refetchDirectory()}
        />
      ) : null}
      {entity === 'players' && isDebouncing ? (
        <Text style={styles.inlineStatus}>Waiting to search…</Text>
      ) : null}
      {entity === 'players' && !isDebouncing && canSearchRemotely && isPlayerFetching ? (
        <LoadingIndicator label="Searching players…" />
      ) : null}
      {entity === 'players' && playerError ? (
        <ErrorState
          message={sportsErrorMessage(playerError)}
          onRetry={isDebouncing || isPlayerFetching ? undefined : () => void refetchPlayers()}
        />
      ) : null}
      {entity === 'clubs' ? (
        <>
          <FilterHeading title="Country" />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chips}
          >
            <FilterChip
              label="All Countries"
              selected={country === null}
              onPress={() => setCountry(null)}
            />
            {countries.map((value) => (
              <FilterChip
                key={value}
                label={value}
                selected={country === value}
                onPress={() => setCountry(value)}
              />
            ))}
          </ScrollView>
          <FilterHeading title="League" />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chips}
          >
            {searchLeagueOptions.map((option) => (
              <FilterChip
                key={option.value}
                label={option.label}
                selected={league === option.value}
                onPress={() => setLeague(option.value)}
              />
            ))}
          </ScrollView>
          <View style={styles.sortRow}>
            <Text style={styles.filterHeading}>Sort</Text>
            <FilterChip
              label="Name A–Z"
              selected={sort === 'name-asc'}
              onPress={() => setSort('name-asc')}
            />
            <FilterChip
              label="Name Z–A"
              selected={sort === 'name-desc'}
              onPress={() => setSort('name-desc')}
            />
          </View>
        </>
      ) : null}
      <View style={styles.countRow}>
        <Text accessibilityLiveRegion="polite" style={styles.resultCount}>
          {entity === 'clubs'
            ? `${results.length} ${results.length === 1 ? 'club' : 'clubs'} available`
            : entity === 'leagues'
              ? `${leagueResults.length} ${leagueResults.length === 1 ? 'league' : 'leagues'} available`
              : `${playerResults.length} ${playerResults.length === 1 ? 'player' : 'players'} available`}
        </Text>
        {entity === 'clubs' && hasFilters ? (
          <Pressable
            accessibilityRole="button"
            onPress={clearAllFilters}
            style={styles.resetButton}
          >
            <Text style={styles.resetText}>Reset filters</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );

  const clubEmptyComponent = useMemo(() => {
    if (entity !== 'clubs' || error || isFetching || isDebouncing) return null;
    if (!normalizedQuery && !cachedCatalogue.length) {
      return (
        <EmptyState
          title="Search for a club"
          description="Enter at least two characters, or visit Home to load league clubs into the local catalogue."
        />
      );
    }
    if (normalizedQuery.length === 1) {
      return (
        <EmptyState
          title="Keep typing"
          description="Enter at least two characters to search the provider."
        />
      );
    }
    if (hasFilters && !results.length) {
      return (
        <EmptyState
          title="No clubs match these filters"
          description="Reset filters or choose a different country or league."
        />
      );
    }
    return (
      <EmptyState
        title="No clubs found"
        description="Try another club name or adjust your filters."
      />
    );
  }, [
    cachedCatalogue.length,
    entity,
    error,
    hasFilters,
    isDebouncing,
    isFetching,
    normalizedQuery,
    results.length,
  ]);

  const leagueEmptyComponent = useMemo(() => {
    if (entity !== 'leagues' || isDirectoryFetching || leagueResults.length) return null;
    return (
      <EmptyState
        title={query.trim() ? 'No leagues found' : 'No leagues available'}
        description={
          directoryError
            ? 'The configured leagues did not match and the provider directory could not be loaded.'
            : query.trim()
              ? 'Try another league name.'
              : 'No configured or provider-directory leagues are available.'
        }
      />
    );
  }, [directoryError, entity, isDirectoryFetching, leagueResults.length, query]);
  const playerEmptyComponent = useMemo(() => {
    if (entity !== 'players' || playerError || isPlayerFetching || isDebouncing) return null;
    return (
      <EmptyState
        title={normalizedQuery ? 'No players found' : 'Search for a player'}
        description={
          normalizedQuery
            ? 'Try another player name or open a club squad to make more players available from cache.'
            : 'Enter at least two characters to search, or open a club squad to search players already cached on this device.'
        }
      />
    );
  }, [entity, isDebouncing, isPlayerFetching, normalizedQuery, playerError]);

  return entity === 'clubs' ? (
    <ScreenContainer>
      <FlatList
        data={results}
        renderItem={renderItem}
        keyExtractor={(club) => club.id}
        ListHeaderComponent={header}
        ListEmptyComponent={clubEmptyComponent ?? undefined}
        ItemSeparatorComponent={Separator}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      />
    </ScreenContainer>
  ) : entity === 'leagues' ? (
    <ScreenContainer>
      <FlatList
        data={leagueResults}
        renderItem={renderLeague}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={header}
        ListEmptyComponent={leagueEmptyComponent ?? undefined}
        ItemSeparatorComponent={Separator}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      />
    </ScreenContainer>
  ) : (
    <ScreenContainer>
      <FlatList
        data={playerResults}
        renderItem={renderPlayer}
        keyExtractor={(player) => player.id}
        ListHeaderComponent={header}
        ListEmptyComponent={playerEmptyComponent ?? undefined}
        ItemSeparatorComponent={Separator}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      />
    </ScreenContainer>
  );
}

function FilterHeading({ title }: { title: string }) {
  return (
    <Text accessibilityRole="header" style={styles.filterHeading}>
      {title}
    </Text>
  );
}

function FilterChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${label}${selected ? ', selected' : ''}`}
      onPress={onPress}
      style={[styles.chip, selected && styles.selectedChip]}
    >
      <Text style={[styles.chipText, selected && styles.selectedChipText]}>{label}</Text>
    </Pressable>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  list: { flexGrow: 1, paddingBottom: spacing.lg },
  header: { gap: spacing.sm, paddingBottom: spacing.md },
  entityRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { color: colors.text, fontSize: fontSizes.heading, fontWeight: fontWeights.bold },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: touchTargets.comfortable,
    paddingHorizontal: spacing.md,
    borderRadius: radii.medium,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    shadowColor: colors.secondary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.035,
    shadowRadius: 4,
    elevation: 1,
  },
  input: {
    flex: 1,
    minHeight: touchTargets.comfortable,
    color: colors.text,
    fontSize: fontSizes.body,
  },
  iconButton: {
    minWidth: touchTargets.minimum,
    minHeight: touchTargets.minimum,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disclosure: {
    color: colors.textMuted,
    fontSize: fontSizes.caption,
    lineHeight: fontSizes.caption + spacing.xs,
  },
  inlineStatus: { color: colors.textMuted, fontSize: fontSizes.bodySmall },
  filterHeading: {
    color: colors.text,
    fontSize: fontSizes.bodySmall,
    fontWeight: fontWeights.semibold,
  },
  chips: { alignItems: 'center', gap: spacing.xs, paddingVertical: spacing.xxs },
  chip: {
    minHeight: touchTargets.minimum,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: colors.border,
  },
  selectedChip: { backgroundColor: colors.primaryDark, borderColor: colors.primaryDark },
  chipText: { color: colors.text, fontSize: fontSizes.caption, fontWeight: fontWeights.semibold },
  selectedChipText: { color: colors.textOnPrimary },
  sortRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.xs },
  countRow: {
    minHeight: touchTargets.minimum,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  resultCount: { color: colors.textMuted, fontSize: fontSizes.bodySmall },
  resetButton: {
    minHeight: touchTargets.minimum,
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
  },
  resetText: {
    color: colors.primary,
    fontSize: fontSizes.bodySmall,
    fontWeight: fontWeights.semibold,
  },
  separator: { height: spacing.sm },
});
