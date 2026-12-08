import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, FlatList, Pressable, ScrollView, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Search } from 'lucide-react-native';
import ScreenContainer from '../../../core/components/ScreenContainer';
import { popup } from '../../../core/store/popupStore';
import { AppText, useTheme } from '../../../core/theme';
import { CaffeineTrackerCard } from '../dashboard/components/CaffeineTrackerCard';
import { CategoryListCard } from '../dashboard/components/CategoryListCard';
import {
  KitchenGearBar,
  type GearFilterId,
} from '../dashboard/components/KitchenGearBar';
import { WorldFamousCard } from '../dashboard/components/WorldFamousCard';
import {
  COFFEE_CATEGORIES,
  TOP_WORLD_FAMOUS,
  type CoffeeCategoryItem,
  type WorldFamousCoffee,
} from '../dashboard/data/dashboardMock';
import {
  FAMOUS_CARD_WIDTH,
  useDashboardStyles,
} from '../dashboard/styles/dashboardStyles';
import MainHeader from '../shared/components/headers/MainHeader';

const DashBoard = () => {
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const s = useDashboardStyles();
  const [gearFilter, setGearFilter] = useState<GearFilterId>('all');
  const scrollX = useRef(new Animated.Value(0)).current;
  const carouselRef = useRef<FlatList<WorldFamousCoffee>>(null);
  const snapInterval = FAMOUS_CARD_WIDTH + theme.spacing.md;

  useEffect(() => {
    scrollX.setValue(0);
    carouselRef.current?.scrollToOffset({ offset: 0, animated: false });
  }, [gearFilter, scrollX]);

  const filteredTop = useMemo(() => {
    if (gearFilter === 'all') return TOP_WORLD_FAMOUS;
    return TOP_WORLD_FAMOUS.filter((r) => r.gearTags.includes(gearFilter));
  }, [gearFilter]);

  const handleFamousPress = (item: WorldFamousCoffee) => {
    navigation.navigate('RecipeDetail', { recipeId: item.id });
  };

  const handleCategoryPress = (item: CoffeeCategoryItem) => {
    navigation.navigate('CategoryRecipes', { categoryId: item.id });
  };

  return (
    <ScreenContainer edges={['bottom']}>
      <MainHeader />

      <ScrollView
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* Minimal Intro Row */}
        <View style={s.introWrap}>
          <View style={s.introRow}>
            <View>
              <AppText variant="overline" tone="gold">
                MORNING POUR
              </AppText>
              <AppText variant="h1" style={s.introTitle}>
                Dial in today&apos;s cup
              </AppText>
            </View>

            <Pressable
              onPress={() => popup.info('Search', 'Recipe search coming soon.')}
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
        <KitchenGearBar selected={gearFilter} onSelect={setGearFilter} />

        {/* Section 1: Iconic 10 Horizontal Carousel */}
        <View style={s.sectionHeader}>
          <View>
            <AppText variant="overline" tone="tertiary">
              SIGNATURE ROASTS
            </AppText>
            <AppText variant="h2">
              {gearFilter === 'all' ? 'Iconic 10' : 'Ready to Brew'}
            </AppText>
          </View>
          <View style={s.sectionCount}>
            <AppText variant="caption" tone="secondary">
              {filteredTop.length} picks
            </AppText>
          </View>
        </View>

        <Animated.FlatList
          ref={carouselRef}
          data={filteredTop}
          keyExtractor={(item) => item.id}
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
              {COFFEE_CATEGORIES.length} styles
            </AppText>
          </View>
        </View>

        <View style={s.categoryList}>
          {COFFEE_CATEGORIES.map((category) => (
            <CategoryListCard
              key={category.id}
              item={category}
              onPress={handleCategoryPress}
            />
          ))}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
};

export default DashBoard;
