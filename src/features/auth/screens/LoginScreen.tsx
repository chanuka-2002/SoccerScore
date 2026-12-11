import type {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';

import { PlaceholderScreen } from '../../../components/PlaceholderScreen';
import type { AuthStackParamList, RootStackParamList } from '../../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;
type RootNavigation = NativeStackNavigationProp<RootStackParamList>;

export function LoginScreen({ navigation }: Props) {
  const rootNavigation = navigation.getParent<RootNavigation>();

  return (
    <PlaceholderScreen
      title="Login"
      description="Authentication is not implemented in this foundation task."
      actions={[
        { label: 'Open registration placeholder', onPress: () => navigation.navigate('Register') },
        { label: 'Return to app', onPress: () => rootNavigation?.navigate('MainTabs') },
      ]}
    />
  );
}
