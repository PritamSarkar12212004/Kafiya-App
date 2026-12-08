import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AuthScreen from '../../modules/auth/screens/AuthScreen';
import CategoryRecipesScreen from '../../modules/collection/screens/CategoryRecipesScreen';
import DashBoard from '../../modules/dashboard/screens/DashboardScreen';
import ProfileScreen from '../../modules/profile/screens/ProfileScreen';
import RecipeDetailScreen from '../../modules/recipe/screens/RecipeDetailScreen';
import SearchScreen from '../../modules/search/screens/SearchScreen';
import { useAuthStore } from '../store/authStore';
import { useTheme } from '../theme';

export type RootStackParamList = {
  AuthStack: undefined;
  MainStack: undefined;
  CategoryRecipes: { categoryId?: string; categoryTitle?: string } | undefined;
  RecipeDetail: { recipeId?: string } | undefined;
  Search: undefined;
  Profile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const RootNavigation = () => {
  const { theme } = useTheme();
  const { isAuthenticated, isHydrated } = useAuthStore();

  if (!isHydrated) {
    return (
      <View
        style={[
          styles.splash,
          { backgroundColor: theme.colors.background },
        ]}>
        <ActivityIndicator size="small" color={theme.colors.accent} />
      </View>
    );
  }

  return (
    <NavigationContainer theme={theme.navigation}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: theme.colors.background },
          navigationBarColor: theme.colors.background,
        }}>
        {!isAuthenticated ? (
          <Stack.Screen name="AuthStack" component={AuthScreen} />
        ) : (
          <>
            <Stack.Screen name="MainStack" component={DashBoard} />
            <Stack.Screen
              name="CategoryRecipes"
              component={CategoryRecipesScreen}
            />
            <Stack.Screen name="RecipeDetail" component={RecipeDetailScreen} />
            <Stack.Screen name="Search" component={SearchScreen} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default RootNavigation;
