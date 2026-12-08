import type { ImageSourcePropType } from 'react-native';
import fullCatalog from './fullCatalog.json';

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
  gearTags: Array<'machine' | 'manual' | 'iced' | 'milk'>;
  taste: {
    sweetness: number;
    acidity: number;
    body: number;
  };
  ingredients: RecipeIngredientItem[];
  equipment: string[];
  baristaTip: string;
  steps: RecipeStepItem[];
  accentShade: 'espresso' | 'roast' | 'amber' | 'cocoa';
  image?: ImageSourcePropType;
};

export type CoffeeCategoryItem = {
  id: string;
  title: string;
  vibe: string;
  recipeCount: number;
  icon: 'flame' | 'snowflake' | 'droplets' | 'compass' | 'sparkles' | 'coffee';
  image?: ImageSourcePropType;
};

type RawCatalogPayload = {
  top10Ids: string[];
  categories: CoffeeCategoryItem[];
  recipes: WorldFamousCoffee[];
};

const catalog = fullCatalog as unknown as RawCatalogPayload;

/** All 483 recipes from the barista catalog. */
export const ALL_KAFIYA_RECIPES: WorldFamousCoffee[] = catalog.recipes;

/** Fast O(1) lookup by recipe ID. */
export const RECIPE_BY_ID: Record<string, WorldFamousCoffee> = Object.fromEntries(
  ALL_KAFIYA_RECIPES.map((r) => [r.id, r]),
);

/** Top 10 iconic coffees for the horizontal carousel. */
export const TOP_WORLD_FAMOUS: WorldFamousCoffee[] = catalog.top10Ids
  .map((id, idx) => {
    const recipe = RECIPE_BY_ID[id];
    if (!recipe) return null;
    return { ...recipe, rank: String(idx + 1).padStart(2, '0') };
  })
  .filter((r): r is WorldFamousCoffee => r !== null);

/** All 18 categories with exact live recipe counts. */
export const COFFEE_CATEGORIES: CoffeeCategoryItem[] = catalog.categories;
