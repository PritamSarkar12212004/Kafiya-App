import { apiGet } from '../../../core/api';
import { buildRecipeQuery } from '../functions';
import type {
  ApiDetailResponse,
  ApiListResponse,
  BackendRecipe,
  RecipeListParams,
} from '../types';

export const recipesApi = {
  list: (params: RecipeListParams & { page?: number }) =>
    apiGet<ApiListResponse<BackendRecipe>>('/recipes', buildRecipeQuery(params)),

  detail: (id: string, lang?: string) =>
    apiGet<ApiDetailResponse<BackendRecipe>>(
      `/recipes/${encodeURIComponent(id)}`,
      { ...(lang ? { lang } : {}), expand: 'true' },
    ),

  related: (id: string, limit = 6) =>
    apiGet<ApiListResponse<BackendRecipe>>(
      `/recipes/${encodeURIComponent(id)}/related`,
      { limit },
    ),
};
