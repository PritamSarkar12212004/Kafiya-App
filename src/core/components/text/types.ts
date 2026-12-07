import type { TextProps } from 'react-native';
import type { TextPresets } from '../../theme/tokens/typography';

export type TextVariant = keyof TextPresets;

export type TextTone =
  | 'text'
  | 'secondary'
  | 'tertiary'
  | 'inverse'
  | 'accent'
  | 'gold'
  | 'danger'
  | 'success'
  | 'warning'
  | 'info'
  | 'onPrimary'
  | 'onAccentSoft';

export type AppTextProps = TextProps & {
  variant?: TextVariant;
  tone?: TextTone;
};
