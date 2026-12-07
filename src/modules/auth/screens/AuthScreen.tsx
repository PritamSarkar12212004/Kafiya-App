import React from 'react';
import { View } from 'react-native';
import ScreenContainer from '../../../core/components/ScreenContainer';
import { AppText, makeStyles } from '../../../core/theme';

const AuthScreen = () => {
  const s = useStyles();

  return (
    <ScreenContainer edges={['top', 'bottom']}>
      <View style={s.content}>
        <AppText variant="overline" tone="gold">
          KAFIYA
        </AppText>
        <AppText variant="h1">Welcome, Barista</AppText>
      </View>
    </ScreenContainer>
  );
};

const useStyles = makeStyles(t => ({
  content: {
    flex: 1,
    paddingHorizontal: t.spacing.lg,
  },
}));

export default AuthScreen;
