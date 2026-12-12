import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, View, type ListRenderItem } from 'react-native';

import { useAppSelector } from '../../../app/hooks';
import { ScreenContainer } from '../../../components/ScreenContainer';
import { LoadingIndicator } from '../../../components/LoadingIndicator';
import { ErrorState } from '../../../components/ErrorState';
import { EmptyState } from '../../../components/EmptyState';
import { useGetClubsByLeagueQuery, sportsErrorMessage } from '../../../services/sportsApi';
import { ClubCard } from '../../clubs/components/ClubCard';
import { discoveryLeagues, type DiscoveryLeague } from '../../clubs/leagues';
import { DiscoveryHeader } from '../components/DiscoveryHeader';
import type { ClubSummary } from '../../../types/football';
import { spacing } from '../../../theme';
import { selectAuthUser } from '../../auth/selectors';
import type { RootStackParamList } from '../../../navigation/types';

type Navigation = NativeStackNavigationProp<RootStackParamList>;

export function HomeScreen() {
  const navigation = useNavigation<Navigation>();
  const user = useAppSelector(selectAuthUser);
  const [league, setLeague] = useState<DiscoveryLeague>(discoveryLeagues[0].query);
  const { currentData, isFetching, error, refetch } = useGetClubsByLeagueQuery(league);
  const featured = useMemo(
    () =>
      [...(currentData ?? [])]
        .sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id))
        .slice(0, 2),
    [currentData],
  );
  const openClub = useCallback(
    (clubId: string) => navigation.navigate('ClubDetails', { clubId }),
    [navigation],
  );
  const renderItem = useCallback<ListRenderItem<ClubSummary>>(
    ({ item }) => <ClubCard club={item} onPress={openClub} />,
    [openClub],
  );

  return (
    <ScreenContainer>
      <FlatList
        key={league}
        data={currentData ?? []}
        renderItem={renderItem}
        keyExtractor={(club) => club.id}
        ItemSeparatorComponent={Separator}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <>
            <DiscoveryHeader
              firstName={user?.firstName || 'football fan'}
              selected={league}
              onSelect={setLeague}
              featured={featured}
              onClubPress={openClub}
            />
            {error ? (
              <ErrorState
                message={sportsErrorMessage(error)}
                onRetry={isFetching ? undefined : () => void refetch()}
              />
            ) : null}
            {isFetching ? <LoadingIndicator label="Loading clubs…" /> : null}
          </>
        }
        ListEmptyComponent={
          !isFetching && !error ? (
            <EmptyState
              title="No clubs available"
              description="The provider returned no clubs for this league."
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
