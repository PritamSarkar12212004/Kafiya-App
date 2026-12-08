export type CategoryIcon =
  | 'flame'
  | 'snowflake'
  | 'droplets'
  | 'compass'
  | 'sparkles'
  | 'coffee';

export type CoffeeCategoryItem = {
  id: string;
  title: string;
  vibe: string;
  recipeCount: number;
  icon: CategoryIcon;
  imageUri?: string;
};
