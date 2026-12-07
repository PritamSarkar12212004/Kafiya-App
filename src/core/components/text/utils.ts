import type { Theme } from '../../theme/presets/theme';
import type { TextTone } from './types';

export const getTextToneColor = (theme: Theme, tone: TextTone): string => {
  const colors = theme.colors;

  switch (tone) {
    case 'secondary':
      return colors.textSecondary;
    case 'tertiary':
      return colors.textTertiary;
    case 'inverse':
      return colors.textInverse;
    case 'accent':
      return colors.accentStrong;
    case 'gold':
      return colors.accent;
    case 'danger':
      return colors.danger;
    case 'success':
      return colors.success;
    case 'warning':
      return colors.warning;
    case 'info':
      return colors.info;
    case 'onPrimary':
      return colors.onPrimary;
    case 'onAccentSoft':
      return colors.onAccentSoft;
    default:
      return colors.text;
  }
};
