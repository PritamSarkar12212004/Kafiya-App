import React, { memo } from 'react';
import {
  Animated,
  type DimensionValue,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../../theme';
import { useSkeletonPulse } from './SkeletonGroup';

type SkeletonBoxProps = {
  width?: DimensionValue;
  height: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * Themed pulse skeleton block.
 *
 * Memoized + driven by {@link useSkeletonPulse}, so re-renders of the parent
 * never restart or duplicate the shimmer animation.
 */
export const SkeletonBox = memo(function SkeletonBox({
  width = '100%',
  height,
  borderRadius,
  style,
}: SkeletonBoxProps) {
  const { theme } = useTheme();
  const pulse = useSkeletonPulse();

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius: borderRadius ?? theme.radius.sm,
          backgroundColor: theme.colors.skeleton,
          opacity: pulse.interpolate({
            inputRange: [0, 1],
            outputRange: [0.5, 1],
          }),
        },
        style,
      ]}
    />
  );
});
