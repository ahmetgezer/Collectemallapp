import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import ErrorBoundary from './src/components/AppErrorBoundary';
import ToastHost from './src/components/ToastHost';
import Root from './Root';

export default function App() {
  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <Root />
        <ToastHost />
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
