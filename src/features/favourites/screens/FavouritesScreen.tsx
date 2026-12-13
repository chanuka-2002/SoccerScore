import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ListRenderItem,
} from 'react-native';

import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { EmptyState } from '../../../components/EmptyState';
import { ErrorState } from '../../../components/ErrorState';
import { LoadingIndicator } from '../../../components/LoadingIndicator';
import { ScreenContainer } from '../../../components/ScreenContainer';
import type { RootStackParamList } from '../../../navigation/types';
import {
  borders,
  colors,
  fontSizes,
  fontWeights,
  radii,
  shadows,
  spacing,
  touchTargets,
} from '../../../theme';
import { selectAuthUser } from '../../auth/selectors';
import {
  hydrateFavourites,
  persistFavourites,
  removeFavourite,
  selectFavouriteError,
  selectFavouriteHydrationStatus,
  selectFavouriteItems,
  selectFavouritePersistenceStatus,
  selectFavouriteRevision,
} from '../favouritesSlice';
import { filterFavourites, type FavouriteEntity, type FavouriteFilter } from '../types';

type Navigation = NavigationProp<RootStackParamList>;

export function FavouritesScreen() {
  const dispatch = useAppDispatch();
  const navigation = useNavigation<Navigation>();
  const user = useAppSelector(selectAuthUser);
  const activeUserId = useAppSelector((state) => state.favourites.activeUserId);
  const hydration = useAppSelector(selectFavouriteHydrationStatus);
  const persistence = useAppSelector(selectFavouritePersistenceStatus);
  const error = useAppSelector(selectFavouriteError);
  const allItems = useAppSelector(selectFavouriteItems);
  const revision = useAppSelector(selectFavouriteRevision);
  const [filter, setFilter] = useState<FavouriteFilter>('all');
  const items = useMemo(
    () => (activeUserId === user?.id ? filterFavourites(allItems, filter) : []),
    [activeUserId, allItems, filter, user?.id],
  );

  const retrySave = () => {
    if (!user || activeUserId !== user.id) return;
    const state = {
      userId: user.id,
      revision,
      items: allItems,
    };
    void dispatch(persistFavourites(state));
  };
  const renderItem = useCallback<ListRenderItem<FavouriteEntity>>(
    ({ item }) => (
      <View style={styles.card}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`View ${item.name} ${item.kind} details`}
          onPress={() =>
            item.kind === 'club'
              ? navigation.navigate('ClubDetails', { clubId: item.entityId })
              : navigation.navigate('PlayerDetails', { playerId: item.entityId })
          }
          style={({ pressed }) => [styles.content, pressed && styles.pressed]}
        >
          <FavouriteBadge uri={item.imageUrl} />
          <View style={styles.copy}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.subtitle}>
              {item.subtitle ?? (item.kind === 'club' ? 'Club' : 'Player')}
            </Text>
          </View>
          <Feather name="chevron-right" size={spacing.lg} color={colors.primary} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Remove ${item.name} from favourites`}
          hitSlop={8}
          onPress={() =>
            user && dispatch(removeFavourite({ userId: user.id, favouriteId: item.id }))
          }
          style={styles.remove}
        >
          <Feather name="heart" size={22} color={colors.error} />
        </Pressable>
      </View>
    ),
    [dispatch, navigation, user],
  );

  if (hydration === 'idle' || hydration === 'loading') {
    return (
      <ScreenContainer>
        <LoadingIndicator label="Loading saved favourites…" />
      </ScreenContainer>
    );
  }
  if (hydration === 'error') {
    return (
      <ScreenContainer>
        <ErrorState
          message={error ?? 'Saved favourites could not be loaded.'}
          onRetry={() => user && void dispatch(hydrateFavourites(user.id))}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <FlatList
        data={items}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text accessibilityRole="header" style={styles.title}>
              Favourites
            </Text>
            <View style={styles.filters}>
              <FilterChip
                label="All"
                selected={filter === 'all'}
                onPress={() => setFilter('all')}
              />
              <FilterChip
                label="Clubs"
                selected={filter === 'club'}
                onPress={() => setFilter('club')}
              />
              <FilterChip
                label="Players"
                selected={filter === 'player'}
                onPress={() => setFilter('player')}
              />
            </View>
            {persistence === 'saving' ? <Text style={styles.status}>Saving changes…</Text> : null}
            {persistence === 'saved' ? (
              <Text style={styles.status}>Saved on this device</Text>
            ) : null}
            {persistence === 'error' ? (
              <ErrorState message={error ?? 'Changes could not be saved.'} onRetry={retrySave} />
            ) : null}
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="heart" size={36} color={colors.primary} />
            <EmptyState
              title="No favourites yet"
              description={
                filter === 'all'
                  ? 'Save clubs and players to find them here, even when offline.'
                  : `Save ${filter === 'club' ? 'clubs' : 'players'} to find them here, even when offline.`
              }
            />
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate('MainTabs', { screen: 'Home' })}
              style={styles.browse}
            >
              <Text style={styles.browseText}>Discover clubs</Text>
            </Pressable>
          </View>
        }
      />
    </ScreenContainer>
  );
}

function FavouriteBadge({ uri }: { uri: string | null }) {
  const [failed, setFailed] = useState(false);
  return (
    <View style={styles.badge}>
      {uri && !failed ? (
        <Image
          source={{ uri }}
          onError={() => setFailed(true)}
          resizeMode="contain"
          style={styles.badgeImage}
        />
      ) : (
        <Feather name="shield" size={spacing.xl} color={colors.primary} />
      )}
    </View>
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
      onPress={onPress}
      style={[styles.filterChip, selected && styles.filterChipSelected]}
    >
      <Text style={[styles.filterText, selected && styles.filterTextSelected]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  list: { paddingBottom: spacing.lg, flexGrow: 1 },
  header: { gap: spacing.xs, paddingBottom: spacing.md },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  filterChip: {
    minHeight: touchTargets.minimum,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: borders.hairline,
    borderColor: colors.border,
  },
  filterChipSelected: { backgroundColor: colors.primaryDark, borderColor: colors.primaryDark },
  filterText: { color: colors.text, fontSize: fontSizes.caption, fontWeight: fontWeights.semibold },
  filterTextSelected: { color: colors.textOnPrimary },
  title: { color: colors.text, fontSize: fontSizes.heading, fontWeight: fontWeights.bold },
  status: { color: colors.textMuted, fontSize: fontSizes.caption },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.medium,
    borderWidth: borders.hairline,
    borderColor: colors.border,
    ...shadows.card,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    minHeight: touchTargets.comfortable,
  },
  badge: {
    width: spacing.xxl,
    height: spacing.xxl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeImage: { width: '100%', height: '100%' },
  copy: { flex: 1, gap: spacing.xxs },
  name: { color: colors.text, fontSize: fontSizes.subtitle, fontWeight: fontWeights.semibold },
  subtitle: { color: colors.textMuted, fontSize: fontSizes.bodySmall },
  remove: {
    minWidth: touchTargets.comfortable,
    minHeight: touchTargets.comfortable,
    alignItems: 'center',
    justifyContent: 'center',
  },
  separator: { height: spacing.sm },
  pressed: { opacity: 0.7 },
  empty: { alignItems: 'center', paddingTop: spacing.xl },
  browse: {
    minHeight: touchTargets.comfortable,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radii.medium,
    backgroundColor: colors.primary,
  },
  browseText: {
    color: colors.textOnPrimary,
    fontSize: fontSizes.body,
    fontWeight: fontWeights.semibold,
  },
});
