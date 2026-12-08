import { apiGet } from '../../../core/api';
import type {
  ApiDetailResponse,
  ApiListResponse,
  BackendCategory,
} from '../types';

export const categoriesApi = {
  list: (params?: { page?: number; limit?: number; q?: string }) =>
    apiGet<ApiListResponse<BackendCategory>>('/catalog/categories', params),

  detail: (id: string) =>
    apiGet<ApiDetailResponse<BackendCategory>>(
      `/catalog/categories/${encodeURIComponent(id)}`,
    ),
};
