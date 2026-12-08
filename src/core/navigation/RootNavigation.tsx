import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AuthScreen from '../../modules/auth/screens/AuthScreen';
import CategoryRecipesScreen from '../../modules/collection/screens/CategoryRecipesScreen';
import RecipeDetailScreen from '../../modules/recipe/screens/RecipeDetailScreen';
import DashBoard from '../../modules/dashboard/screens/DashboardScreen';
import { useTheme } from '../theme';

export type RootStackParamList = {
  AuthStack: undefined;
  MainStack: undefined;
  CategoryRecipes: { categoryId?: string; categoryTitle?: string } | undefined;
  RecipeDetail: { recipeId?: string } | undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const RootNavigation = () => {
  const { theme } = useTheme();

  return (
    <NavigationContainer theme={theme.navigation}>
      <Stack.Navigator
        initialRouteName="MainStack"
        screenOptions={{
          headerShown: false,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: theme.colors.background },
          navigationBarColor: theme.colors.background,
        }}>
        <Stack.Screen name="AuthStack" component={AuthScreen} />
        <Stack.Screen name="MainStack" component={DashBoard} />
        <Stack.Screen name="CategoryRecipes" component={CategoryRecipesScreen} />
        <Stack.Screen name="RecipeDetail" component={RecipeDetailScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default RootNavigation;
