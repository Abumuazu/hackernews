import React from 'react';
import { StatusBar, StyleSheet, useColorScheme } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TabNavigator } from '@navigation/TabNavigator';
import { Colors } from '@shared/theme';
import { ErrorBoundary } from '@shared/components/ErrorBoundary';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: 2,
      gcTime: 10 * 60 * 1000,
    },
  },
});

const styles = StyleSheet.create({ root: { flex: 1 } });

export default function App(): React.ReactElement {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const colors = isDark ? Colors.dark : Colors.light;

  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={styles.root}>
        <SafeAreaProvider>
          <QueryClientProvider client={queryClient}>
            <StatusBar
              barStyle={isDark ? 'light-content' : 'dark-content'}
              backgroundColor={colors.header.background}
              translucent={false}
            />
            <NavigationContainer
              theme={{
                dark: isDark,
                colors: {
                  primary: colors.accent,
                  background: colors.background,
                  card: colors.header.background,
                  text: colors.text.primary,
                  border: colors.border,
                  notification: colors.accent,
                },
              }}
            >
              <TabNavigator />
            </NavigationContainer>
          </QueryClientProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}
