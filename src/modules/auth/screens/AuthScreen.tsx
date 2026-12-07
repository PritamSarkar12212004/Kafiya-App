import { View, Text } from 'react-native';
import React from 'react';
import ScreenContainer from '../../../core/components/ScreenContainer';

const AuthScreen = () => {
  return (
    <ScreenContainer edges={['top', 'bottom']}>
      <View>
        <Text>AuthScreen</Text>
      </View>
    </ScreenContainer>
  );
};

export default AuthScreen;
