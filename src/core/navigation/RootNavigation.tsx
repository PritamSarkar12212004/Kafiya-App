import React from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AuthScreen from '../../modules/auth/screens/AuthScreen';
import CategoryRecipesScreen from '../../modules/collection/screens/CategoryRecipesScreen';
import DashBoard from '../../modules/dashboard/screens/DashboardScreen';
import AccountDetailsScreen from '../../modules/profile/screens/AccountDetailsScreen';
import AppearanceScreen from '../../modules/profile/screens/AppearanceScreen';
import DeleteAccountScreen from '../../modules/profile/screens/DeleteAccountScreen';
import LanguageScreen from '../../modules/profile/screens/LanguageScreen';
import ProfileScreen from '../../modules/profile/screens/ProfileScreen';
import LegalDocScreen from '../../modules/legal/screens/LegalDocScreen';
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
  AccountDetails: undefined;
  Appearance: undefined;
  LanguagePrefs: undefined;
  DeleteAccount: undefined;
  LegalDoc: { slug: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const SPLASH_LOGO = require('../../../assets/images/splash-logo.png');

const RootNavigation = () => {
  const { theme } = useTheme();
  const { isAuthenticated, isHydrated } = useAuthStore();

  if (!isHydrated) {
    return (
      <View style={styles.splash}>
        <Image
          source={SPLASH_LOGO}
          style={styles.splashIcon}
          resizeMode="contain"
        />
        <Text style={styles.splashTitle}>KAFIYA</Text>
        <Text style={styles.splashSubtitle}>BARISTA HANDBOOK</Text>
        <ActivityIndicator
          size="small"
          color="#D8AF66"
          style={styles.splashLoader}
        />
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
            <Stack.Screen name="AccountDetails" component={AccountDetailsScreen} />
            <Stack.Screen name="Appearance" component={AppearanceScreen} />
            <Stack.Screen name="LanguagePrefs" component={LanguageScreen} />
            <Stack.Screen name="DeleteAccount" component={DeleteAccountScreen} />
            <Stack.Screen name="LegalDoc" component={LegalDocScreen} />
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
    backgroundColor: '#15100C',
  },
  splashIcon: {
    width: 190,
    height: 190,
  },
  splashTitle: {
    marginTop: 12,
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: 4,
    color: '#F5EFE6',
  },
  splashSubtitle: {
    marginTop: 4,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 2.5,
    color: '#D8AF66',
  },
  splashLoader: {
    marginTop: 28,
  },
});

export default RootNavigation;
