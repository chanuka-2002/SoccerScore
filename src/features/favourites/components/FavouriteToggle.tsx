import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet } from 'react-native';

import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { colors, touchTargets } from '../../../theme';
import {
  selectClubFavourite,
  selectFavouriteHydrationStatus,
  toggleFavourite,
} from '../favouritesSlice';
import { toClubFavourite } from '../types';

type Props = {
  club: Parameters<typeof toClubFavourite>[0];
};

export function FavouriteToggle({ club }: Props) {
  const dispatch = useAppDispatch();
  const userId = useAppSelector((state) => state.auth.user?.id);
  const isFavourite = useAppSelector((state) => selectClubFavourite(state, club.id));
  const ready = useAppSelector(selectFavouriteHydrationStatus) === 'ready';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${isFavourite ? 'Remove' : 'Add'} ${club.name} ${isFavourite ? 'from' : 'to'} favourites`}
      accessibilityState={{ checked: isFavourite, disabled: !ready }}
      accessibilityHint={
        isFavourite
          ? 'Removes this club from your saved clubs'
          : 'Saves this club to your favourites'
      }
      disabled={!userId || !ready}
      hitSlop={8}
      onPress={() => {
        if (userId && ready)
          dispatch(toggleFavourite({ userId, favourite: toClubFavourite(club) }));
      }}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Feather
        name={isFavourite ? 'heart' : 'heart'}
        size={22}
        color={isFavourite ? colors.error : colors.textMuted}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: touchTargets.comfortable,
    minHeight: touchTargets.comfortable,
  },
  pressed: { opacity: 0.65 },
});
