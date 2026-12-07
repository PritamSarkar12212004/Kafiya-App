import { createStaticNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthStack } from '../stack/AuthAuthStack';

const RootStack = createNativeStackNavigator({
  initialRouteName: 'AuthStack',
  screenOptions: {
    headerShadowVisible: false,
    headerShown: false,
    contentStyle: { backgroundColor: '#FFFFFF' },
  },
  screens: {
    AuthStack,
  },
});

const Navigation = createStaticNavigation(RootStack);
const RootNavigation = () => <Navigation />;

export default RootNavigation;
