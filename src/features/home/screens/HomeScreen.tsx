import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { useCallback, useMemo, useRef } from 'react';
import { FlatList, StyleSheet, View, type ListRenderItem } from 'react-native';

import { useAppSelector } from '../../../app/hooks';
import { ScreenContainer } from '../../../components/ScreenContainer';
import { LoadingIndicator } from '../../../components/LoadingIndicator';
import { ErrorState } from '../../../components/ErrorState';
import { EmptyState } from '../../../components/EmptyState';
import { DiscoveryFooter } from '../../../components/DiscoveryFooter';
import { useClubDiscovery } from '../../clubs/useClubDiscovery';
import { ClubCard } from '../../clubs/components/ClubCard';
import { DiscoveryHeader } from '../components/DiscoveryHeader';
import type { ClubSummary } from '../../../types/football';
import { spacing } from '../../../theme';
import { selectAuthUser } from '../../auth/selectors';
import type { RootStackParamList } from '../../../navigation/types';
import type { MatchMode } from '../../matches/types';

type Navigation = NativeStackNavigationProp<RootStackParamList>;

export function HomeScreen() {
  const navigation = useNavigation<Navigation>();
  const user = useAppSelector(selectAuthUser);
  const { state, controller } = useClubDiscovery(user?.id);
  const gesture = useRef({ pending: false, startY: 0 });
  const featured = useMemo(() => state.clubs.slice(0, 2), [state.clubs]);
  const initialError = !state.loadedLeagues.length ? state.error : null;
  const openClub = useCallback(
    (clubId: string) => navigation.navigate('ClubDetails', { clubId }),
    [navigation],
  );
  const openLeague = useCallback(
    (leagueId: string) => navigation.navigate('LeagueDetails', { leagueId }),
    [navigation],
  );
  const openMatch = useCallback(
    (matchId: string) => navigation.navigate('MatchDetails', { matchId }),
    [navigation],
  );
  const openAllMatches = useCallback(
    (mode: MatchMode, leagueId: string) => {
      navigation.navigate('MainTabs', { screen: 'Matches', params: { mode, leagueId } });
    },
    [navigation],
  );
  const renderItem = useCallback<ListRenderItem<ClubSummary>>(
    ({ item }) => <ClubCard club={item} onPress={openClub} />,
    [openClub],
  );

  return (
    <ScreenContainer>
      <FlatList
        key={state.selection}
        data={state.clubs}
        renderItem={renderItem}
        keyExtractor={(club) => club.id}
        ItemSeparatorComponent={Separator}
        contentContainerStyle={styles.list}
        onEndReached={() => void controller.onEndReached()}
        onEndReachedThreshold={0.4}
        onScrollBeginDrag={(event) => {
          gesture.current = { pending: true, startY: event.nativeEvent.contentOffset.y };
        }}
        onScroll={(event) => {
          const y = event.nativeEvent.contentOffset.y;
          if (gesture.current.pending && y > 0 && y - gesture.current.startY >= spacing.xs) {
            gesture.current.pending = false;
            controller.allowScrollLoad();
          }
        }}
        scrollEventThrottle={16}
        refreshing={state.phase === 'refresh'}
        onRefresh={() => {
          gesture.current.pending = false;
          void controller.refresh();
        }}
        ListHeaderComponent={
          <>
            <DiscoveryHeader
              firstName={user?.firstName || 'football fan'}
              selected={state.selection}
              onSelect={(selection) => {
                gesture.current.pending = false;
                void controller.select(selection);
              }}
              featured={featured}
              onClubPress={openClub}
              onLeaguePress={openLeague}
              onMatchPress={openMatch}
              onViewMatches={openAllMatches}
            />
            {initialError ? (
              <ErrorState message={initialError} onRetry={() => void controller.retry()} />
            ) : null}
            {state.phase === 'initial' ? <LoadingIndicator label="Loading clubs…" /> : null}
          </>
        }
        ListEmptyComponent={
          state.phase === 'idle' && !state.error ? (
            <EmptyState
              title="No clubs available"
              description="No clubs returned so far. Other configured leagues may have results."
            />
          ) : undefined
        }
        ListFooterComponent={
          state.loadedLeagues.length ? (
            <DiscoveryFooter
              loading={state.phase === 'more'}
              error={state.error}
              exhausted={state.exhausted}
              noNewResults={state.lastAddedCount === 0}
              count={state.clubs.length}
              canLoadMore={
                state.phase === 'idle' &&
                !state.exhausted &&
                !state.error &&
                state.selection === 'all'
              }
              onRetry={() => void controller.retry()}
              onLoadMore={() => void controller.loadMore()}
            />
          ) : undefined
        }
      />
    </ScreenContainer>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}
const styles = StyleSheet.create({
  list: { paddingBottom: spacing.lg },
  separator: { height: spacing.sm },
});
