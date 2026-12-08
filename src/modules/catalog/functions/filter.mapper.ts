import type { QueryParams } from '../../../core/api';
import type { GearFilterId, RecipeListParams } from '../types';

/**
 * Translates the UI "What's in your kitchen?" gear chips into backend filters.
 * Returns an empty object for the `all` chip.
 */
export function buildGearFilterParams(gearFilter?: GearFilterId): QueryParams {
  switch (gearFilter) {
    case 'machine':
      return { brew_method_id: 'espresso_machine' };
    case 'iced':
      return { category_ids: 'cold' };
    case 'milk':
      return { category_ids: 'with_milk' };
    case 'manual':
      return { category_ids: 'black' };
    default:
      return {};
  }
}

/** UI list params → `/recipes` query string params. */
export function buildRecipeQuery(
  params: RecipeListParams & { page?: number },
): QueryParams {
  const { page = 1, limit, q, categoryId, gearFilter } = params;
  const gear = buildGearFilterParams(gearFilter);

  return {
    page,
    limit,
    q: q?.trim() || undefined,
    category_ids: categoryId ?? gear.category_ids,
    brew_method_id: gear.brew_method_id,
    sort: 'title',
  };
}
