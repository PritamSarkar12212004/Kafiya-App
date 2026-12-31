import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  StyleSheet,
  View,
  type ImageResizeMode,
  type ImageStyle,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSkeletonPulse } from './SkeletonGroup';

type SkeletonImageProps = {
  uri?: string | null;
  style?: StyleProp<ImageStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  resizeMode?: ImageResizeMode;
  borderRadius?: number;
  /** Rendered when there is no uri or the image fails to load. */
  fallback?: React.ReactNode;
};

/**
 * Remote image with a shimmer placeholder + 200ms fade-in.
 *
 * Avoids the blank-box flash you get from a bare `<Image>` on slow networks
 * and gracefully renders `fallback` for missing/broken artwork.
 */
export function SkeletonImage({
  uri,
  style,
  containerStyle,
  resizeMode = 'cover',
  borderRadius = 0,
  fallback,
}: SkeletonImageProps) {
  const [loading, setLoading] = useState(Boolean(uri));
  const [failed, setFailed] = useState(false);
  const fade = useRef(new Animated.Value(0)).current;
  const pulse = useSkeletonPulse();

  const pulseOpacity = useMemo(
    () =>
      pulse.interpolate({
        inputRange: [0, 1],
        outputRange: [0.5, 1],
      }),
    [pulse],
  );

  useEffect(() => {
    setLoading(Boolean(uri));
    setFailed(false);
    fade.setValue(0);
  }, [uri, fade]);

  const handleLoad = () => {
    setLoading(false);
    Animated.timing(fade, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  const handleError = () => {
    setLoading(false);
    setFailed(true);
  };

  if (!uri || failed) {
    return (
      <View style={[styles.wrap, { borderRadius }, containerStyle]}>
        {fallback}
      </View>
    );
  }

  return (
    <View style={[styles.wrap, { borderRadius }, containerStyle]}>
      <Animated.Image
        source={{ uri }}
        style={[styles.image, { borderRadius }, style, { opacity: fade }]}
        resizeMode={resizeMode}
        onLoad={handleLoad}
        onError={handleError}
      />
      {loading ? (
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            styles.skeleton,
            {
              borderRadius,
              opacity: pulseOpacity,
            },
          ]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  skeleton: {
    backgroundColor: 'rgba(150, 120, 90, 0.28)',
  },
});
