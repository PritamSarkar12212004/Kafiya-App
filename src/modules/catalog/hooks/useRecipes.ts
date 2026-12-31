import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from '@tanstack/react-query';
import {
  COLLECTION_PAGE_SIZE,
  RECIPE_PAGE_SIZE,
} from '../../../core/constants/api.constants';
import { useLocale } from '../../../core/store/localeStore';
import { recipesApi } from '../api';
import { mapBackendRecipe, mapRecipePage } from '../functions';
import type { RecipeListParams, WorldFamousCoffee } from '../types';

export const recipeQueryKeys = {
  all: ['recipes'] as const,
  list: (params: RecipeListParams, locale: string) =>
    ['recipes', 'list', locale, params] as const,
  detail: (id: string, locale: string) =>
    ['recipes', 'detail', locale, id] as const,
};

/** Single page of recipes — used by the dashboard carousel. */
export function useRecipes(params: RecipeListParams = {}) {
  const locale = useLocale();
  const limit = params.limit ?? RECIPE_PAGE_SIZE;

  return useQuery({
    queryKey: recipeQueryKeys.list({ ...params, limit }, locale),
    queryFn: async () => {
      const res = await recipesApi.list({ ...params, limit, page: 1 });
      return { items: mapRecipePage(res.data, 0), meta: res.meta };
    },
    // Keeps the previous page on screen while a new gear filter loads,
    // so the carousel never flashes back to a skeleton.
    placeholderData: keepPreviousData,
  });
}

/** Infinite recipe feed — used by the category/collection list. */
export function useInfiniteRecipes(params: RecipeListParams = {}) {
  const locale = useLocale();
  const limit = params.limit ?? COLLECTION_PAGE_SIZE;

  return useInfiniteQuery({
    queryKey: [...recipeQueryKeys.list({ ...params, limit }, locale), 'infinite'],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const res = await recipesApi.list({ ...params, limit, page: pageParam });
      return {
        items: mapRecipePage(res.data, (pageParam - 1) * limit),
        meta: res.meta,
      };
    },
    getNextPageParam: lastPage =>
      lastPage.meta.hasNext ? lastPage.meta.page + 1 : undefined,
    placeholderData: keepPreviousData,
  });
}

/** Expanded recipe detail (ingredients, equipment, method references). */
export function useRecipeDetail(id?: string) {
  const locale = useLocale();
  return useQuery({
    queryKey: recipeQueryKeys.detail(id ?? '', locale),
    enabled: Boolean(id),
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<WorldFamousCoffee> => {
      const res = await recipesApi.detail(id as string);
      return mapBackendRecipe(res.data, 0);
    },
  });
}
