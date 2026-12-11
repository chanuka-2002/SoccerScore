import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { PlaceholderScreen } from '../../../components/PlaceholderScreen';
import type { RootStackParamList } from '../../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'PlayerDetails'>;

export function PlayerDetailsScreen({ route }: Props) {
  return (
    <PlaceholderScreen
      title="Player details"
      description="Player data is not loaded in this navigation placeholder."
      routeId={route.params.playerId}
    />
  );
}
