import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { PlaceholderScreen } from '../../../components/PlaceholderScreen';
import type { RootStackParamList } from '../../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'MatchDetails'>;

export function MatchDetailsScreen({ route }: Props) {
  return (
    <PlaceholderScreen
      title="Match details"
      description="Match data is not loaded in this navigation placeholder."
      routeId={route.params.matchId}
    />
  );
}
