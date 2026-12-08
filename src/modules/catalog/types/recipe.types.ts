/**
 * UI models consumed by Kafiya screens. Mapped once from the backend DTOs
 * in `functions/recipe.mapper.ts` so components never touch raw API shapes.
 */

export type RecipeIngredientItem = {
  id: string;
  name: string;
  amount: number | null;
  unit: string;
};

export type RecipeStepItem = {
  text: string;
  durationSec?: number;
};

export type GearFilterId = 'all' | 'manual' | 'machine' | 'iced' | 'milk';

export type RecipeTaste = {
  sweetness: number;
  acidity: number;
  body: number;
};

export type RecipeAccentShade = 'espresso' | 'roast' | 'amber' | 'cocoa';

export type WorldFamousCoffee = {
  id: string;
  rank: string;
  name: string;
  origin: string;
  method: string;
  categoryIds: string[];
  tastingNote: string;
  servings: number;
  yieldMl: number;
  coffeeG: number;
  waterMl: number;
  grindLevel: string;
  dose: string;
  temp: string;
  time: string;
  caffeineMg: number;
  gearTags: GearFilterId[];
  taste: RecipeTaste;
  ingredients: RecipeIngredientItem[];
  equipment: string[];
  baristaTip: string;
  steps: RecipeStepItem[];
  accentShade: RecipeAccentShade;
  imageUri?: string;
};

export type RecipeListParams = {
  categoryId?: string;
  q?: string;
  gearFilter?: GearFilterId;
  limit?: number;
};
