import AuthScreen from '../../modules/auth/screens/AuthScreen';
import { createNativeStackScreen } from '@react-navigation/native-stack';

export const AuthStack = createNativeStackScreen({
  screen: AuthScreen,
  options: { title: 'Kafiya' },
});
