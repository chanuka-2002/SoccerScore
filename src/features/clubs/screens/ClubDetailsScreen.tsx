import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { PlaceholderScreen } from '../../../components/PlaceholderScreen';
import type { RootStackParamList } from '../../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'ClubDetails'>;

export function ClubDetailsScreen({ route }: Props) {
  return (
    <PlaceholderScreen
      title="Club details"
      description="Club data is not loaded in this navigation placeholder."
      routeId={route.params.clubId}
    />
  );
}
