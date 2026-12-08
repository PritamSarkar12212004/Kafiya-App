import { useQuery } from '@tanstack/react-query';
import { CATEGORY_LIST_LIMIT } from '../../../core/constants/api.constants';
import { categoriesApi } from '../api';
import { mapBackendCategory } from '../functions';

export const categoryQueryKeys = {
  all: ['categories'] as const,
  list: () => ['categories', 'list'] as const,
  detail: (id: string) => ['categories', 'detail', id] as const,
};

/** Full brew-collection list (only ~18 docs — one cached request is enough). */
export function useCategories() {
  return useQuery({
    queryKey: categoryQueryKeys.list(),
    staleTime: 10 * 60_000,
    queryFn: async () => {
      const res = await categoriesApi.list({ limit: CATEGORY_LIST_LIMIT });
      return res.data.map(mapBackendCategory);
    },
  });
}

export function useCategoryDetail(id?: string) {
  return useQuery({
    queryKey: categoryQueryKeys.detail(id ?? ''),
    enabled: Boolean(id),
    staleTime: 10 * 60_000,
    queryFn: async () => {
      const res = await categoriesApi.detail(id as string);
      return mapBackendCategory(res.data);
    },
  });
}
