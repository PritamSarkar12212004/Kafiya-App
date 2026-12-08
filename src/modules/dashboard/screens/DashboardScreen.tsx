import React, { useCallback, useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Search } from 'lucide-react-native';
import { MainHeader, ScreenContainer } from '../../../core/components';
import { useT } from '../../../core/i18n/translations';
import { RECIPE_PAGE_SIZE } from '../../../core/constants/api.constants';
import type { RootStackParamList } from '../../../core/navigation/RootNavigation';
import { popup } from '../../../core/store/popupStore';
import { AppText, useTheme } from '../../../core/theme';
import { useCategories, useRecipes } from '../../catalog/hooks';
import type {
  CoffeeCategoryItem,
  GearFilterId,
  WorldFamousCoffee,
} from '../../catalog/types';
import {
  CaffeineTrackerCard,
  CategoryListCard,
  KitchenGearBar,
  WorldFamousCard,
} from '../components';
import { DashboardSkeleton } from '../skeletons/DashboardSkeleton';
import { FAMOUS_CARD_WIDTH, useDashboardStyles } from '../styles/dashboard.styles';

type DashboardNavigation = NativeStackNavigationProp<RootStackParamList>;

const DashboardScreen = () => {
  const navigation = useNavigation<DashboardNavigation>();
  const { theme } = useTheme();
  const t = useT();
  const s = useDashboardStyles();
  const [gearFilter, setGearFilter] = useState<GearFilterId>('all');
  const scrollX = useRef(new Animated.Value(0)).current;
  const carouselRef = useRef<FlatList<WorldFamousCoffee>>(null);
  const snapInterval = FAMOUS_CARD_WIDTH + theme.spacing.md;

  const recipesQuery = useRecipes({ limit: RECIPE_PAGE_SIZE, gearFilter });
  const categoriesQuery = useCategories();

  const recipes = recipesQuery.data?.items ?? [];
  const categories = categoriesQuery.data ?? [];
  const isFirstLoad = recipesQuery.isLoading || categoriesQuery.isLoading;
  const error = (recipesQuery.error ?? categoriesQuery.error) as Error | null;
  const isRefreshing = recipesQuery.isRefetching || categoriesQuery.isRefetching;

  const handleGearChange = useCallback(
    (next: GearFilterId) => {
      setGearFilter(next);
      scrollX.setValue(0);
      carouselRef.current?.scrollToOffset({ offset: 0, animated: false });
    },
    [scrollX],
  );

  const handleRefresh = useCallback(() => {
    recipesQuery.refetch();
    categoriesQuery.refetch();
  }, [recipesQuery, categoriesQuery]);

  const handleFamousPress = useCallback(
    (item: WorldFamousCoffee) => {
      navigation.navigate('RecipeDetail', { recipeId: item.id });
    },
    [navigation],
  );

  const handleCategoryPress = useCallback(
    (item: CoffeeCategoryItem) => {
      navigation.navigate('CategoryRecipes', { categoryId: item.id });
    },
    [navigation],
  );

  return (
    <ScreenContainer edges={['bottom']}>
      <MainHeader />

      {isFirstLoad ? (
        <DashboardSkeleton />
      ) : error ? (
        <View style={theme.styles.emptyState}>
          <AppText variant="title">Couldn&apos;t reach the bar</AppText>
          <AppText
            variant="bodySm"
            tone="tertiary"
            style={theme.styles.emptyText}>
            {error.message}
          </AppText>
          <Pressable
            onPress={handleRefresh}
            accessibilityRole="button"
            style={({ pressed }) => [
              theme.styles.chip,
              pressed && theme.styles.cardPressed,
            ]}>
            <AppText variant="caption" tone="accent">
              Try again
            </AppText>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={theme.colors.accent}
              colors={[theme.colors.accent]}
            />
          }>
          {/* Minimal Intro Row */}
          <View style={s.introWrap}>
            <View style={s.introRow}>
              <View>
                <AppText variant="overline" tone="gold">
                  {t.morningPour}
                </AppText>
                <AppText variant="h1" style={s.introTitle}>
                  {t.dialInCup}
                </AppText>
              </View>

              <Pressable
                onPress={() => navigation.navigate('Search')}
                accessibilityRole="button"
                accessibilityLabel="Search recipes"
                style={({ pressed }) => [
                  s.searchIconBtn,
                  pressed && theme.styles.cardPressed,
                ]}>
                <Search size={18} color={theme.colors.text} strokeWidth={2} />
              </Pressable>
            </View>
          </View>

          {/* Daily Caffeine Tracker */}
          <CaffeineTrackerCard />

          {/* What's in Your Kitchen? Gear Matcher */}
          <KitchenGearBar selected={gearFilter} onSelect={handleGearChange} />

          {/* Section 1: Signature Roasts Carousel */}
          <View style={s.sectionHeader}>
            <View>
              <AppText variant="overline" tone="tertiary">
                SIGNATURE ROASTS
              </AppText>
              <AppText variant="h2">
                {gearFilter === 'all' ? 'Iconic Picks' : 'Ready to Brew'}
              </AppText>
            </View>
            <View style={s.sectionCount}>
              <AppText variant="caption" tone="secondary">
                {recipesQuery.data?.meta.total ?? recipes.length} recipes
              </AppText>
            </View>
          </View>

          {recipes.length === 0 ? (
            <View style={theme.styles.emptyState}>
              <AppText variant="bodySm" tone="tertiary">
                No recipes match this gear yet.
              </AppText>
            </View>
          ) : (
            <Animated.FlatList
              ref={carouselRef}
              data={recipes}
              keyExtractor={item => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={s.carouselContent}
              snapToInterval={snapInterval}
              snapToAlignment="start"
              decelerationRate="fast"
              scrollEventThrottle={16}
              onScroll={Animated.event(
                [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                { useNativeDriver: true },
              )}
              renderItem={({ item, index }) => (
                <WorldFamousCard
                  item={item}
                  index={index}
                  scrollX={scrollX}
                  snapInterval={snapInterval}
                  onPress={handleFamousPress}
                />
              )}
            />
          )}

          {/* Section 2: Brew Collections */}
          <View style={s.sectionHeader}>
            <View>
              <AppText variant="overline" tone="tertiary">
                BY MOOD &amp; CRAFT
              </AppText>
              <AppText variant="h2">Brew Collections</AppText>
            </View>
            <View style={s.sectionCount}>
              <AppText variant="caption" tone="secondary">
                {categories.length} styles
              </AppText>
            </View>
          </View>

          <View style={s.categoryList}>
            {categories.map(category => (
              <CategoryListCard
                key={category.id}
                item={category}
                onPress={handleCategoryPress}
              />
            ))}
          </View>
        </ScrollView>
      )}
    </ScreenContainer>
  );
};

export default DashboardScreen;
