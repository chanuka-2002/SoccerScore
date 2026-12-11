import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';

import { PlaceholderScreen } from '../../../components/PlaceholderScreen';
import type { RootStackParamList } from '../../../navigation/types';

type Navigation = NativeStackNavigationProp<RootStackParamList>;

export function SettingsScreen() {
  const navigation = useNavigation<Navigation>();

  return (
    <PlaceholderScreen
      title="Settings"
      description="Settings and account features are not implemented yet."
      actions={[
        {
          label: 'Open authentication placeholders',
          onPress: () => navigation.navigate('AuthStack', { screen: 'Login' }),
        },
        { label: 'Open About', onPress: () => navigation.navigate('About') },
      ]}
    />
  );
}
