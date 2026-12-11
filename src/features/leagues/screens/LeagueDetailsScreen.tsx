import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { PlaceholderScreen } from '../../../components/PlaceholderScreen';
import type { RootStackParamList } from '../../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'LeagueDetails'>;

export function LeagueDetailsScreen({ route }: Props) {
  return (
    <PlaceholderScreen
      title="League details"
      description="League data is not loaded in this navigation placeholder."
      routeId={route.params.leagueId}
    />
  );
}
