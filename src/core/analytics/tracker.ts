import { Platform } from 'react-native';
import { apiPost } from '../api';
import { authStore } from '../store/authStore';
import { localeStore } from '../store/localeStore';

export type TrackEventType =
  | 'app_open'
  | 'login'
  | 'recipe_view'
  | 'category_view'
  | 'search'
  | 'brew_start'
  | 'brew_complete'
  | 'language_change';

/**
 * Non-blocking, fire-and-forget telemetry helper.
 * Never throws or slows down UI interactions.
 */
export function trackEvent(
  eventType: TrackEventType,
  payload?: {
    targetId?: string;
    targetTitle?: string;
    meta?: Record<string, unknown>;
  },
) {
  if (!authStore.getSnapshot().isAuthenticated) return;

  apiPost('/analytics/track', {
    eventType,
    targetId: payload?.targetId ?? '',
    targetTitle: payload?.targetTitle ?? '',
    meta: {
      platform: Platform.OS,
      locale: localeStore.getSnapshot(),
      ...(payload?.meta ?? {}),
    },
  }).catch(() => {
    // Telemetry is best-effort and must never surface errors to users.
  });
}
