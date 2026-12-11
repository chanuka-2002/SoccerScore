import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';

import { PlaceholderScreen } from '../../../components/PlaceholderScreen';
import type { RootStackParamList } from '../../../navigation/types';

type Navigation = NativeStackNavigationProp<RootStackParamList>;

export function HomeScreen() {
  const navigation = useNavigation<Navigation>();

  return (
    <PlaceholderScreen
      title="SoccerScore"
      description="The app foundation is ready. Home and football data features are not implemented yet."
      actions={[
        {
          label: 'Verify ClubDetails route',
          onPress: () => navigation.navigate('ClubDetails', { clubId: 'foundation-check' }),
        },
        {
          label: 'Verify LeagueDetails route',
          onPress: () => navigation.navigate('LeagueDetails', { leagueId: 'foundation-check' }),
        },
        {
          label: 'Verify PlayerDetails route',
          onPress: () => navigation.navigate('PlayerDetails', { playerId: 'foundation-check' }),
        },
        {
          label: 'Verify MatchDetails route',
          onPress: () => navigation.navigate('MatchDetails', { matchId: 'foundation-check' }),
        },
      ]}
    />
  );
}
