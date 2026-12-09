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
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ArrowLeft, Coffee, Search, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { trackEvent } from '../../../core/analytics/tracker';
import { ScreenContainer } from '../../../core/components';
import { useT } from '../../../core/i18n/translations';
import { useDebounce } from '../../../core/hooks';
import type { RootStackParamList } from '../../../core/navigation/RootNavigation';
import { AppText, makeStyles, useTheme } from '../../../core/theme';
import { useInfiniteRecipes } from '../../catalog/hooks';
import { RecipeRowSkeleton } from '../../catalog/skeletons';
import type { WorldFamousCoffee } from '../../catalog/types';
import { RecipeListCard } from '../../collection/components';

const QUICK_SUGGESTIONS = [
  'Espresso',
  'Cappuccino',
  'Cold Brew',
  'Turkish',
  'Latte',
  'Mocha',
  'AeroPress',
  'V60',
];

const keyExtractor = (item: WorldFamousCoffee) => item.id;

const SearchScreen = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { top } = useSafeAreaInsets();
  const { theme } = useTheme();
  const t = useT();
  const s = useStyles();

  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query.trim(), 300);

  useEffect(() => {
    if (debouncedQuery.length >= 2) {
      trackEvent('search', {
        targetId: debouncedQuery.toLowerCase(),
        targetTitle: debouncedQuery,
      });
    }
  }, [debouncedQuery]);

  const recipesQuery = useInfiniteRecipes({
    q: debouncedQuery || undefined,
    limit: 15,
  });

  const recipes = useMemo(
    () => recipesQuery.data?.pages.flatMap((page) => page.items) ?? [],
    [recipesQuery.data],
  );
  const total = recipesQuery.data?.pages[0]?.meta.total ?? 0;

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

  return (
    <ScreenContainer edges={['bottom']}>
      {/* Top Search Header */}
      <View style={[s.header, { paddingTop: top + theme.spacing.sm }]}>
        <View style={s.searchRow}>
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

          <View style={[theme.styles.searchBar, s.searchBar]}>
            <Search
              size={16}
              color={theme.colors.textTertiary}
              strokeWidth={2}
            />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={t.searchPlaceholder}
              placeholderTextColor={theme.colors.textTertiary}
              autoFocus
              returnKeyType="search"
              style={s.input}
            />
            {query.length > 0 ? (
              <Pressable
                onPress={() => setQuery('')}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Clear search">
                <X
                  size={15}
                  color={theme.colors.textTertiary}
                  strokeWidth={2}
                />
              </Pressable>
            ) : null}
          </View>
        </View>

        {/* Quick Search Suggestions */}
        {!debouncedQuery ? (
          <View style={s.chipsWrap}>
            {QUICK_SUGGESTIONS.map((term) => (
              <Pressable
                key={term}
                onPress={() => setQuery(term)}
                accessibilityRole="button"
                style={({ pressed }) => [
                  theme.styles.chip,
                  pressed && theme.styles.cardPressed,
                ]}>
                <AppText variant="caption" tone="secondary">
                  {term}
                </AppText>
              </Pressable>
            ))}
          </View>
        ) : (
          <View style={s.resultMeta}>
            <AppText variant="caption" tone="tertiary">
              {recipesQuery.isLoading
                ? 'Searching...'
                : `${total} ${total === 1 ? 'recipe' : 'recipes'} found for "${debouncedQuery}"`}
            </AppText>
          </View>
        )}
      </View>

      {/* Results List */}
      {recipesQuery.isLoading ? (
        <View style={s.skeletonList}>
          {[0, 1, 2, 3, 4].map((idx) => (
            <RecipeRowSkeleton key={idx} />
          ))}
        </View>
      ) : recipesQuery.isError ? (
        <View style={theme.styles.emptyState}>
          <AppText variant="title">Search failed</AppText>
          <AppText
            variant="bodySm"
            tone="tertiary"
            style={theme.styles.emptyText}>
            {(recipesQuery.error as Error).message}
          </AppText>
          <Pressable
            onPress={() => recipesQuery.refetch()}
            style={theme.styles.chip}>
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
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={Platform.OS === 'android'}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={7}
          onEndReachedThreshold={0.5}
          onEndReached={handleEndReached}
          refreshControl={
            <RefreshControl
              refreshing={
                recipesQuery.isRefetching && !recipesQuery.isFetchingNextPage
              }
              onRefresh={() => {
                recipesQuery.refetch();
              }}
              tintColor={theme.colors.accent}
              colors={[theme.colors.accent]}
            />
          }
          renderItem={renderRecipeItem}
          ListEmptyComponent={
            <View style={theme.styles.emptyState}>
              <Coffee
                size={30}
                color={theme.colors.accent}
                strokeWidth={1.8}
              />
              <AppText variant="title">{t.noRecipesMatched}</AppText>
              <AppText variant="bodySm" tone="tertiary">
                Try searching by drink name, brew method, or ingredient.
              </AppText>
            </View>
          }
          ListFooterComponent={
            recipesQuery.isFetchingNextPage ? (
              <View style={s.footerLoader}>
                <ActivityIndicator color={theme.colors.accent} />
              </View>
            ) : undefined
          }
        />
      )}
    </ScreenContainer>
  );
};

const useStyles = makeStyles(({ colors, spacing, radius, size }) => ({
  header: {
    backgroundColor: colors.surface,
    borderBottomWidth: size.hairline,
    borderBottomColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  backBtn: {
    width: size.controlSm,
    height: size.controlSm,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceSunken,
    borderWidth: size.hairline,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBar: {
    flex: 1,
    height: size.control,
  },
  input: {
    flex: 1,
    color: colors.text,
    fontSize: 14,
    paddingVertical: 0,
    includeFontPadding: false,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  resultMeta: {
    paddingHorizontal: spacing.xs,
  },
  skeletonList: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  listContent: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing['4xl'],
  },
  footerLoader: {
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
}));

export default SearchScreen;
