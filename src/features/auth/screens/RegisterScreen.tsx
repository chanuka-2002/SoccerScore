import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { PlaceholderScreen } from '../../../components/PlaceholderScreen';
import type { AuthStackParamList } from '../../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  return (
    <PlaceholderScreen
      title="Register"
      description="Registration is not implemented in this foundation task."
      actions={[
        { label: 'Back to login placeholder', onPress: () => navigation.navigate('Login') },
      ]}
    />
  );
}
