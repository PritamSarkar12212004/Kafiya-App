import { createNativeStackScreen } from '@react-navigation/native-stack';
import DashBoard from '../../modules/dashboard/screens/DashboardScreen';

export const MainStack = createNativeStackScreen({
  screen: DashBoard,
});
