import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  type PropsWithChildren,
} from 'react';
import { Animated } from 'react-native';

/**
 * Shares ONE animation driver across every skeleton in the subtree.
 *
 * Without it, a screen with 40 skeleton boxes runs 40 independent loops
 * (40 native animation nodes). With it, the whole skeleton screen pulses on a
 * single `Animated.Value`, which keeps the JS thread and native driver cheap.
 */
const SkeletonPulseContext = createContext<Animated.Value | null>(null);

export function SkeletonGroup({ children }: PropsWithChildren) {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <SkeletonPulseContext.Provider value={pulse}>
      {children}
    </SkeletonPulseContext.Provider>
  );
}

/** Returns the shared pulse when inside a {@link SkeletonGroup}, else a private one. */
export function useSkeletonPulse(): Animated.Value {
  const shared = useContext(SkeletonPulseContext);
  const fallback = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (shared) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(fallback, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(fallback, {
          toValue: 0,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [shared, fallback]);

  return shared ?? fallback;
}
