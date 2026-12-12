import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { colors, touchTargets } from '../../../theme';
import {
  selectFavouriteHydrationStatus,
  selectPlayerFavourite,
  toggleFavourite,
} from '../favouritesSlice';
import { toPlayerFavourite } from '../types';

type Player = Parameters<typeof toPlayerFavourite>[0];

export function PlayerFavouriteToggle({ player }: { player: Player }) {
  const dispatch = useAppDispatch();
  const userId = useAppSelector((state) => state.auth.user?.id);
  const selected = useAppSelector((state) => selectPlayerFavourite(state, player.id));
  const ready = useAppSelector(selectFavouriteHydrationStatus) === 'ready';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${selected ? 'Remove' : 'Add'} ${player.name} ${selected ? 'from' : 'to'} favourites`}
      accessibilityState={{ checked: selected, disabled: !ready }}
      accessibilityHint={
        selected
          ? 'Removes this player from your saved players'
          : 'Saves this player to your favourites'
      }
      disabled={!userId || !ready}
      hitSlop={8}
      onPress={() =>
        userId &&
        ready &&
        dispatch(toggleFavourite({ userId, favourite: toPlayerFavourite(player) }))
      }
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Feather name="heart" size={22} color={selected ? colors.error : colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minWidth: touchTargets.comfortable,
    minHeight: touchTargets.comfortable,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.65 },
});
