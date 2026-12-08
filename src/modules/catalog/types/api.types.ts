/**
 * Raw shapes returned by the Kafiya backend (`/api/v1`).
 * UI models live in `recipe.types.ts` / `category.types.ts`.
 */

export type RangeOrNumber =
  | number
  | { min?: number; max?: number }
  | null
  | undefined;

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
  locale?: string;
};

export type ApiListResponse<T> = {
  success: boolean;
  message: string;
  data: T[];
  meta: PaginationMeta;
};

export type ApiDetailResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

export type BackendIngredientEntry = {
  ingredient_id?: string;
  component_id?: string;
  amount?: number | null;
  unit?: string | null;
};

export type BackendRecipe = {
  id: string;
  title: string;
  description?: string;
  barista_tip?: string | null;
  servings?: number;
  yield_ml_per_serving?: RangeOrNumber;
  brew_method_id?: string | null;
  category_ids?: string[];
  equipment_ids?: string[];
  ingredient_entries?: BackendIngredientEntry[];
  instructions?: string[];
  instruction_duration_seconds?: Array<{ min?: number; max?: number } | null>;
  brew_parameters?: {
    grind_level_id?: string | null;
    coffee_g?: RangeOrNumber;
    water_ml?: RangeOrNumber;
    beverage_yield_g?: RangeOrNumber;
    water_temperature_c?: RangeOrNumber;
    time_seconds?: RangeOrNumber;
  };
  taste?: {
    sweetness?: number;
    acidity?: number;
    body?: number;
  };
  image?: string | null;
  references?: {
    ingredients?: Array<{
      ingredient_id?: string;
      component_id?: string;
      title?: string;
      amount?: number | null;
      unit?: string | null;
    }>;
    equipment?: Array<{ id?: string; title?: string }>;
    brew_method?: { id?: string; title?: string } | null;
    grind_level?: { id?: string; title?: string } | null;
  };
};

export type BackendCategory = {
  id: string;
  title: string;
  description?: string | null;
  image?: string | null;
};
