import { resolveAssetUrl } from '../../../core/api';
import type {
  BackendRecipe,
  RangeOrNumber,
  WorldFamousCoffee,
} from '../types';

const SHADES: Array<WorldFamousCoffee['accentShade']> = [
  'espresso',
  'roast',
  'amber',
  'cocoa',
];

function numVal(v: RangeOrNumber): number | null {
  if (v == null) return null;
  if (typeof v === 'number') return v;
  return v.max ?? v.min ?? null;
}

function fmtVal(v: RangeOrNumber, unit: string): string | null {
  if (v == null) return null;
  if (typeof v === 'number') return `${v}${unit}`;
  const min = v.min ?? v.max;
  const max = v.max ?? v.min;
  if (min == null || max == null) return null;
  return min === max ? `${min}${unit}` : `${min}-${max}${unit}`;
}

function fmtTime(v: RangeOrNumber): string {
  const sec = numVal(v);
  if (sec == null) return '2m';
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const rem = sec % 60;
  return rem === 0 ? `${m}m` : `${m}m ${rem}s`;
}

function titleCaseId(id?: string | null): string {
  if (!id) return 'Signature';
  return id
    .replace(/_/g, ' ')
    .replace(/\b\w/g, ch => ch.toUpperCase());
}

/**
 * Backend recipe DTO → UI model.
 *
 * The backend sends ranges (`{min,max}`), nested references and relative image
 * paths; the UI wants flat strings, resolved URLs and a stable accent shade.
 */
export function mapBackendRecipe(
  r: BackendRecipe,
  index = 0,
): WorldFamousCoffee {
  const bp = r.brew_parameters ?? {};
  const coffeeG = numVal(bp.coffee_g) ?? 18;
  const waterMl = numVal(bp.water_ml) ?? numVal(bp.beverage_yield_g) ?? 120;
  const yieldMl = numVal(r.yield_ml_per_serving) ?? waterMl;
  const methodTitle =
    r.references?.brew_method?.title ?? titleCaseId(r.brew_method_id);
  const grindTitle =
    r.references?.grind_level?.title ?? titleCaseId(bp.grind_level_id ?? 'medium');

  const rawIngredients =
    r.references?.ingredients && r.references.ingredients.length > 0
      ? r.references.ingredients
      : r.ingredient_entries ?? [];

  const ingredients = rawIngredients.map((entry, idx) => {
    const id = entry.ingredient_id ?? entry.component_id ?? `ing_${idx}`;
    const title = (entry as { title?: string | null }).title;
    const resolvedTitle: string = title && title.trim() ? title : titleCaseId(id);
    return {
      id,
      name: resolvedTitle,
      amount: typeof entry.amount === 'number' ? entry.amount : null,
      unit: entry.unit ?? '',
    };
  });

  const equipment =
    r.references?.equipment && r.references.equipment.length > 0
      ? r.references.equipment.map(e => e.title ?? titleCaseId(e.id))
      : (r.equipment_ids ?? []).map(id => titleCaseId(id));

  const steps = (r.instructions ?? []).map((text, idx) => {
    const dur = r.instruction_duration_seconds?.[idx];
    const durationSec = dur ? dur.max ?? dur.min : undefined;
    return durationSec ? { text, durationSec } : { text };
  });

  const catIds = r.category_ids ?? [];
  const gearTags: WorldFamousCoffee['gearTags'] = [];
  if (r.brew_method_id === 'espresso_machine' || catIds.includes('machine')) {
    gearTags.push('machine');
  } else {
    gearTags.push('manual');
  }
  if (catIds.includes('cold') || r.brew_method_id === 'cold_brew') {
    gearTags.push('iced');
  }
  if (catIds.includes('with_milk')) {
    gearTags.push('milk');
  }

  return {
    id: r.id,
    rank: String(index + 1).padStart(2, '0'),
    name: r.title,
    origin: methodTitle.toUpperCase(),
    method: methodTitle,
    categoryIds: catIds,
    tastingNote: r.description ?? '',
    servings: r.servings ?? 1,
    yieldMl,
    coffeeG,
    waterMl,
    grindLevel: grindTitle,
    dose: fmtVal(bp.coffee_g, 'g') ?? `${coffeeG}g`,
    temp: fmtVal(bp.water_temperature_c, '°C') ?? '92°C',
    time: fmtTime(bp.time_seconds),
    caffeineMg: Math.min(280, Math.max(40, Math.round(coffeeG * 7.5))),
    gearTags,
    taste: {
      sweetness: r.taste?.sweetness ?? 3,
      acidity: r.taste?.acidity ?? 3,
      body: r.taste?.body ?? 3,
    },
    ingredients,
    equipment,
    baristaTip: r.barista_tip ?? '',
    steps,
    accentShade: SHADES[index % SHADES.length],
    imageUri: resolveAssetUrl(r.image),
  };
}

/** Maps a raw recipe page into UI models, keeping global rank/shade stable. */
export function mapRecipePage(
  recipes: BackendRecipe[],
  offset: number,
): WorldFamousCoffee[] {
  return recipes.map((recipe, idx) => mapBackendRecipe(recipe, offset + idx));
}
