import { createStaticNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthStack } from '../stack/AuthAuthStack';
import { useTheme } from '../theme';
import { MainStack } from '../stack/MainStack';

const RootStack = createNativeStackNavigator({
  initialRouteName: 'AuthStack',
  screenOptions: {
    headerShadowVisible: false,
    headerShown: false,
  },
  screens: {
    AuthStack,
    MainStack,
  },
});

const Navigation = createStaticNavigation(RootStack);
const RootNavigation = () => {
  const { theme } = useTheme();
  return <Navigation theme={theme.navigation} />;
};

export default RootNavigation;
