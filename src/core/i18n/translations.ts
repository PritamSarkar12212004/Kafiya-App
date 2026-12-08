import { useQuery } from '@tanstack/react-query';
import { apiGet } from '../api';
import { useAuthStore } from '../store/authStore';
import { useLocale, type LocaleOption } from '../store/localeStore';

export type AppStrings = {
  morningPour: string;
  dialInCup: string;
  signatureRoasts: string;
  iconicPicks: string;
  readyToBrew: string;
  byMoodCraft: string;
  brewCollections: string;
  searchPlaceholder: string;
  noRecipesMatched: string;
  profileTitle: string;
  appearance: string;
  themeMode: string;
  dark: string;
  light: string;
  language: string;
  logOut: string;
  languageUpdatedTitle: string;
};

/** Minimal English fallback used only while the backend translations request is in flight. */
const FALLBACK_STRINGS: AppStrings = {
  morningPour: 'MORNING POUR',
  dialInCup: "Dial in today's cup",
  signatureRoasts: 'SIGNATURE ROASTS',
  iconicPicks: 'Iconic 10',
  readyToBrew: 'Ready to Brew',
  byMoodCraft: 'BY MOOD & CRAFT',
  brewCollections: 'Brew Collections',
  searchPlaceholder: 'Search 480+ coffee recipes...',
  noRecipesMatched: 'No recipes matched',
  profileTitle: 'Profile & Preferences',
  appearance: 'APPEARANCE',
  themeMode: 'Theme Mode',
  dark: 'Dark',
  light: 'Light',
  language: 'LANGUAGE',
  logOut: 'Log Out',
  languageUpdatedTitle: 'Language Updated',
};

type LocalesResponse = {
  success: boolean;
  data: LocaleOption[];
};

type UiStringsResponse = {
  success: boolean;
  data: {
    locale: string;
    strings: AppStrings;
  };
};

/** Fetches the ordered list of supported languages dynamically from `/api/v1/locales`. */
export function useLocales() {
  const { isAuthenticated } = useAuthStore();
  return useQuery({
    queryKey: ['locales', 'list'],
    enabled: isAuthenticated,
    staleTime: 10 * 60_000,
    queryFn: async () => {
      const res = await apiGet<LocalesResponse>('/locales');
      return res.data;
    },
  });
}

/** Fetches UI translations for the active locale dynamically from `/api/v1/locales/strings`. */
export function useT(): AppStrings {
  const locale = useLocale();
  const { isAuthenticated } = useAuthStore();

  const { data } = useQuery({
    queryKey: ['locales', 'strings', locale],
    enabled: isAuthenticated,
    staleTime: 10 * 60_000,
    queryFn: async () => {
      const res = await apiGet<UiStringsResponse>('/locales/strings', {
        lang: locale,
      });
      return res.data.strings;
    },
  });

  return data ?? FALLBACK_STRINGS;
}
