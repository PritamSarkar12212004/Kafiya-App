import { useMemo, type PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets, type Edge } from 'react-native-safe-area-context';

const DEFAULT_EDGES: Edge[] = ['bottom'];

type Props = PropsWithChildren<{
  edges?: Edge[];
}>;

const ScreenContainer = ({ children, edges = DEFAULT_EDGES }: Props) => {
  const insets = useSafeAreaInsets();
  const safeAreaStyle = useMemo(
    () => ({
      paddingTop: edges.includes('top') ? insets.top : 0,
      paddingBottom: edges.includes('bottom') ? insets.bottom : 0,
      paddingLeft: edges.includes('left') ? insets.left : 0,
      paddingRight: edges.includes('right') ? insets.right : 0,
    }),
    [edges, insets],
  );

  return <View style={[styles.container, safeAreaStyle]}>{children}</View>;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default ScreenContainer;
