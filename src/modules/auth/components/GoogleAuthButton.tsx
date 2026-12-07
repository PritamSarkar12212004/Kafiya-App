import React from 'react';
import { AppButton } from '../../../core/components/AppButton';
import { useAuthStyles } from '../styles/authStyles';
import { GoogleLogo } from '../../../core/components/icons/GoogleIcon';

type GoogleAuthButtonProps = {
  onPress: () => void;
};

export function GoogleAuthButton({
  onPress,
  loading,
}: GoogleAuthButtonProps & { loading: boolean }) {
  const s = useAuthStyles();

  return (
    <AppButton
      title="Continue with Google"
      variant="secondary"
      onPress={onPress}
      style={s.googleBtn}
      leftIcon={<GoogleLogo />}
      size="lg"
      loading={loading}
    />
  );
}
