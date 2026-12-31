import { useQuery } from '@tanstack/react-query';
import { CATEGORY_LIST_LIMIT } from '../../../core/constants/api.constants';
import { useLocale } from '../../../core/store/localeStore';
import { categoriesApi } from '../api';
import { mapBackendCategory } from '../functions';

export const categoryQueryKeys = {
  all: ['categories'] as const,
  list: (locale: string) => ['categories', 'list', locale] as const,
  detail: (id: string, locale: string) => ['categories', 'detail', id, locale] as const,
};

/** Full brew-collection list (only ~18 docs — one cached request is enough). */
export function useCategories() {
  const locale = useLocale();
  return useQuery({
    queryKey: categoryQueryKeys.list(locale),
    staleTime: 10 * 60_000,
    queryFn: async () => {
      const res = await categoriesApi.list({ limit: CATEGORY_LIST_LIMIT });
      return res.data.map(mapBackendCategory);
    },
  });
}

export function useCategoryDetail(id?: string) {
  const locale = useLocale();
  return useQuery({
    queryKey: categoryQueryKeys.detail(id ?? '', locale),
    enabled: Boolean(id),
    staleTime: 10 * 60_000,
    queryFn: async () => {
      const res = await categoriesApi.detail(id as string);
      return mapBackendCategory(res.data);
    },
  });
}
