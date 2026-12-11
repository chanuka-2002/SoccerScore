import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';

import { useAppSelector } from '../../../app/hooks';
import { PlaceholderScreen } from '../../../components/PlaceholderScreen';
import { selectAuthUser } from '../../auth/selectors';
import type { RootStackParamList } from '../../../navigation/types';

type Navigation = NativeStackNavigationProp<RootStackParamList>;

export function HomeScreen() {
  const navigation = useNavigation<Navigation>();
  const user = useAppSelector(selectAuthUser);

  return (
    <PlaceholderScreen
      title={`Welcome, ${user?.firstName ?? 'football fan'}`}
      description="Your SoccerScore home is ready. Football discovery and scores will be added in their planned tasks."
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
