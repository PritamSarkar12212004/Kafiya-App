import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  TextInput,
  View,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { ArrowLeft, Search, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { trackEvent } from '../../../core/analytics/tracker';
import { ScreenContainer } from '../../../core/components';
import { useDebounce } from '../../../core/hooks';
import { AppText, useTheme } from '../../../core/theme';
import { useCategoryDetail, useInfiniteRecipes } from '../../catalog/hooks';
import type { WorldFamousCoffee } from '../../catalog/types';
import { RecipeListCard } from '../components';
import { CategoryRecipesSkeleton } from '../skeletons';
import { useCollectionStyles } from '../styles/collection.styles';

type CollectionRouteParams = {
  categoryId?: string;
};

const keyExtractor = (item: WorldFamousCoffee) => item.id;

const CategoryRecipesScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const { categoryId } = (route.params as CollectionRouteParams | undefined) ?? {};
  const { top } = useSafeAreaInsets();
  const { theme } = useTheme();
  const s = useCollectionStyles();

  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query.trim(), 350);

  const categoryQuery = useCategoryDetail(categoryId);
  const recipesQuery = useInfiniteRecipes({
    categoryId,
    q: debouncedQuery || undefined,
  });

  const category = categoryQuery.data;

  useEffect(() => {
    if (category?.id) {
      trackEvent('category_view', {
        targetId: category.id,
        targetTitle: category.title,
      });
    }
  }, [category?.id, category?.title]);
  const recipes = useMemo(
    () => recipesQuery.data?.pages.flatMap(page => page.items) ?? [],
    [recipesQuery.data],
  );
  const total = recipesQuery.data?.pages[0]?.meta.total ?? recipes.length;
  const isFirstLoad =
    recipesQuery.isLoading || (categoryQuery.isLoading && !category);

  const handleRecipePress = useCallback(
    (item: WorldFamousCoffee) => {
      navigation.navigate('RecipeDetail', { recipeId: item.id });
    },
    [navigation],
  );

  const renderRecipeItem = useCallback(
    ({ item }: { item: WorldFamousCoffee }) => (
      <RecipeListCard item={item} onPress={handleRecipePress} />
    ),
    [handleRecipePress],
  );

  const handleEndReached = useCallback(() => {
    if (recipesQuery.hasNextPage && !recipesQuery.isFetchingNextPage) {
      recipesQuery.fetchNextPage();
    }
  }, [recipesQuery]);

  const handleRefresh = useCallback(() => {
    recipesQuery.refetch();
    categoryQuery.refetch();
  }, [recipesQuery, categoryQuery]);

  return (
    <ScreenContainer edges={['bottom']}>
      {isFirstLoad ? (
        <View style={{ paddingTop: top }}>
          <CategoryRecipesSkeleton />
        </View>
      ) : (
        <>
          <View style={[s.header, { paddingTop: top }]}>
            <View style={s.headerTopRow}>
              <Pressable
                onPress={() => navigation.goBack()}
                accessibilityRole="button"
                accessibilityLabel="Go back"
                style={({ pressed }) => [
                  s.backBtn,
                  pressed && theme.styles.cardPressed,
                ]}>
                <ArrowLeft size={18} color={theme.colors.text} strokeWidth={2.2} />
              </Pressable>

              <View style={s.countPill}>
                <AppText variant="caption" tone="accent">
                  {total} {total === 1 ? 'recipe' : 'recipes'}
                </AppText>
              </View>
            </View>

            <View style={s.headerMeta}>
              <AppText variant="overline" tone="gold">
                BREW COLLECTION
              </AppText>
              <AppText variant="h1">{category?.title ?? 'Collection'}</AppText>
              <AppText variant="bodySm" tone="secondary" numberOfLines={1}>
                {category?.vibe ?? 'Tap to explore recipes'}
              </AppText>
            </View>

            <View style={[theme.styles.searchBar, { marginTop: theme.spacing.md }]}>
              <Search size={16} color={theme.colors.textTertiary} strokeWidth={2} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder={`Search in ${category?.title ?? 'collection'}...`}
                placeholderTextColor={theme.colors.textTertiary}
                style={{
                  flex: 1,
                  color: theme.colors.text,
                  fontSize: 14,
                  paddingVertical: 0,
                  includeFontPadding: false,
                }}
                returnKeyType="search"
              />
              {query.length > 0 ? (
                <Pressable onPress={() => setQuery('')} hitSlop={8}>
                  <X size={15} color={theme.colors.textTertiary} strokeWidth={2} />
                </Pressable>
              ) : null}
            </View>
          </View>

          {recipesQuery.isError ? (
            <View style={theme.styles.emptyState}>
              <AppText variant="title">Couldn&apos;t load recipes</AppText>
              <AppText
                variant="bodySm"
                tone="tertiary"
                style={theme.styles.emptyText}>
                {(recipesQuery.error as Error).message}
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
            <FlatList
              data={recipes}
              keyExtractor={keyExtractor}
              contentContainerStyle={s.listContent}
              showsVerticalScrollIndicator={false}
              removeClippedSubviews={Platform.OS === 'android'}
              initialNumToRender={8}
              maxToRenderPerBatch={8}
              windowSize={7}
              onEndReachedThreshold={0.6}
              onEndReached={handleEndReached}
              refreshControl={
                <RefreshControl
                  refreshing={recipesQuery.isRefetching && !recipesQuery.isFetchingNextPage}
                  onRefresh={handleRefresh}
                  tintColor={theme.colors.accent}
                  colors={[theme.colors.accent]}
                />
              }
              renderItem={renderRecipeItem}
              ListEmptyComponent={
                <View style={theme.styles.emptyState}>
                  <AppText variant="bodySm" tone="tertiary">
                    No recipes found.
                  </AppText>
                </View>
              }
              ListFooterComponent={
                recipesQuery.isFetchingNextPage ? (
                  <View style={theme.styles.emptyState}>
                    <ActivityIndicator color={theme.colors.accent} />
                  </View>
                ) : undefined
              }
            />
          )}
        </>
      )}
    </ScreenContainer>
  );
};

export default CategoryRecipesScreen;
