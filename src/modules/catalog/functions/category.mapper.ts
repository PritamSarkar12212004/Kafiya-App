import { resolveAssetUrl } from '../../../core/api';
import type {
  CategoryIcon,
  CoffeeCategoryItem,
  BackendCategory,
} from '../types';

const CATEGORY_ICON_MAP: Record<string, CategoryIcon> = {
  black: 'coffee',
  with_milk: 'droplets',
  cold: 'snowflake',
  countries: 'compass',
  with_spices: 'flame',
  with_chocolate_and_cocoa: 'sparkles',
  with_syrups: 'sparkles',
  with_fruits: 'sparkles',
  with_honey: 'flame',
  with_alcohol: 'flame',
  with_egg: 'droplets',
  autumn_warmups: 'flame',
  machine: 'coffee',
  instant_coffee: 'coffee',
  cocktail: 'sparkles',
  dessert: 'sparkles',
  chocolate_drink: 'droplets',
  tasting: 'compass',
};

/** Backend catalog category → UI card model. */
export function mapBackendCategory(
  category: BackendCategory,
): CoffeeCategoryItem {
  return {
    id: category.id,
    title: category.title.replace(/\s*🎃/g, ''),
    vibe: category.description?.trim() || 'Tap to explore recipes',
    recipeCount: 0,
    icon: CATEGORY_ICON_MAP[category.id] ?? 'coffee',
    imageUri: resolveAssetUrl(category.image),
  };
}
