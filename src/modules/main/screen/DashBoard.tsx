import React from 'react';
import { View } from 'react-native';
import ScreenContainer from '../../../core/components/ScreenContainer';
import { useScreenStyles } from '../shared/styles/screenStyle';
import MainHeader from '../shared/components/headers';

const DashBoard = () => {
  const { mainScreen } = useScreenStyles();

  return (
    <ScreenContainer edges={['bottom']}>
      <MainHeader />
      <View style={mainScreen} />
    </ScreenContainer>
  );
};

export default DashBoard;
