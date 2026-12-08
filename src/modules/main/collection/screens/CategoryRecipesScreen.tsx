import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, TextInput, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { ArrowLeft, ArrowUpRight, Coffee, Search, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ScreenContainer from '../../../../core/components/ScreenContainer';
import { AppText, useTheme } from '../../../../core/theme';
import {
  ALL_KAFIYA_RECIPES,
  COFFEE_CATEGORIES,
  type WorldFamousCoffee,
} from '../../dashboard/data/dashboardMock';
import { useCollectionStyles } from '../styles/collectionStyles';

type CollectionRouteParams = {
  categoryId?: string;
};

const CategoryRecipesScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const { categoryId } = (route.params as CollectionRouteParams | undefined) ?? {};
  const { top } = useSafeAreaInsets();
  const { theme } = useTheme();
  const s = useCollectionStyles();

  const [query, setQuery] = useState('');

  const category = useMemo(
    () => COFFEE_CATEGORIES.find((c) => c.id === categoryId) ?? COFFEE_CATEGORIES[0],
    [categoryId],
  );

  const recipes = useMemo(() => {
    const inCategory = ALL_KAFIYA_RECIPES.filter((r) =>
      r.categoryIds.includes(category.id),
    );
    const q = query.trim().toLowerCase();
    if (!q) return inCategory;
    return inCategory.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.method.toLowerCase().includes(q) ||
        r.tastingNote.toLowerCase().includes(q),
    );
  }, [category.id, query]);

  const handleRecipePress = (item: WorldFamousCoffee) => {
    navigation.navigate('RecipeDetail', { recipeId: item.id });
  };

  return (
    <ScreenContainer edges={['bottom']}>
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
              {recipes.length} {recipes.length === 1 ? 'recipe' : 'recipes'}
            </AppText>
          </View>
        </View>

        <View style={s.headerMeta}>
          <AppText variant="overline" tone="gold">
            BREW COLLECTION
          </AppText>
          <AppText variant="h1">{category.title}</AppText>
          <AppText variant="bodySm" tone="secondary" numberOfLines={1}>
            {category.vibe}
          </AppText>
        </View>

        <View style={[theme.styles.searchBar, { marginTop: theme.spacing.md }]}>
          <Search size={16} color={theme.colors.textTertiary} strokeWidth={2} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={`Search in ${category.title}...`}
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

      <FlatList
        data={recipes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={s.listContent}
        showsVerticalScrollIndicator={false}
        initialNumToRender={12}
        maxToRenderPerBatch={12}
        windowSize={7}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => handleRecipePress(item)}
            accessibilityRole="button"
            style={({ pressed }) => [
              s.recipeCard,
              pressed && theme.styles.cardPressed,
            ]}>
            <View style={s.rankBadge}>
              <Coffee size={22} color={theme.colors.onPrimary} strokeWidth={1.9} />
            </View>

            <View style={s.cardBody}>
              <AppText variant="overline" tone="gold">
                {item.origin} · {item.method.toUpperCase()}
              </AppText>
              <AppText variant="title" numberOfLines={1}>
                {item.name}
              </AppText>
              <AppText variant="caption" tone="secondary" numberOfLines={2}>
                {item.tastingNote}
              </AppText>

              <View style={s.cardMetaRow}>
                <View style={s.specPill}>
                  <AppText variant="caption" tone="secondary">
                    {item.dose} · {item.temp} · {item.time}
                  </AppText>
                </View>
              </View>
            </View>

            <View style={s.arrowCircle}>
              <ArrowUpRight
                size={16}
                color={theme.colors.accent}
                strokeWidth={2.2}
              />
            </View>
          </Pressable>
        )}
      />
    </ScreenContainer>
  );
};

export default CategoryRecipesScreen;
