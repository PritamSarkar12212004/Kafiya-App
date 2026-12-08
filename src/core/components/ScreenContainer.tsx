import { useMemo, type PropsWithChildren } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets, type Edge } from 'react-native-safe-area-context';
import { useTheme } from '../theme';

const DEFAULT_EDGES: Edge[] = ['bottom'];

type Props = PropsWithChildren<{
  edges?: Edge[];
  style?: StyleProp<ViewStyle>;
}>;

const ScreenContainer = ({ children, edges = DEFAULT_EDGES, style }: Props) => {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const safeAreaStyle = useMemo(
    () => ({
      paddingTop: edges.includes('top') ? insets.top : 0,
      paddingBottom: edges.includes('bottom') ? insets.bottom : 0,
      paddingLeft: edges.includes('left') ? insets.left : 0,
      paddingRight: edges.includes('right') ? insets.right : 0,
    }),
    [edges, insets],
  );

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.colors.background },
        safeAreaStyle,
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default ScreenContainer;
