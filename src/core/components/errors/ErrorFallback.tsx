import { View, Text } from 'react-native';
import React, { useState } from 'react';
import { FallbackProps } from 'react-error-boundary';

const ErrorFallback = ({ error, resetErrorBoundary }: FallbackProps) => {
  const [showDetails, setShowDetails] = useState(false);

  const errorMessage =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
      ? error
      : 'An unknown rendering error occurred.';

  return (
    <View>
      <Text>ErrorFallback</Text>
    </View>
  );
};

export default ErrorFallback;
