import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, useColorScheme } from 'react-native';
import { Colors } from '../theme/colors';

interface Props {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}
interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }
  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    if (__DEV__) {
      // eslint-disable-next-line no-console
      console.error('[ErrorBoundary]', error, info);
    }
  }
  private handleReset = (): void => {
    this.setState({ hasError: false, error: null });
  };
  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? <ErrorFallback error={this.state.error} onReset={this.handleReset} />
      );
    }
    return this.props.children;
  }
}

function ErrorFallback({
  error,
  onReset,
}: {
  error: Error | null;
  onReset: () => void;
}): React.ReactElement {
  const isDark = useColorScheme() === 'dark';
  const colors = isDark ? Colors.dark : Colors.light;
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={styles.emoji}>{'⚠️'}</Text>
      <Text style={[styles.title, { color: colors.text.primary }]}>{'Something went wrong'}</Text>
      <Text style={[styles.subtitle, { color: colors.text.secondary }]}>
        {'Your bookmarks and data are safe.'}
      </Text>
      {__DEV__ && error !== null && (
        <Text style={[styles.detail, { color: colors.error }]}>{error.message}</Text>
      )}
      <TouchableOpacity
        style={[styles.button, { backgroundColor: colors.accent }]}
        onPress={onReset}
        activeOpacity={0.8}
      >
        <Text style={styles.buttonText}>{'Try again'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const WHITE = '#FFFFFF';

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  emoji: { fontSize: 48, marginBottom: 16 },
  title: { fontSize: 20, fontWeight: '700', textAlign: 'center', marginBottom: 8 },
  subtitle: { fontSize: 15, lineHeight: 22, textAlign: 'center', marginBottom: 8 },
  detail: {
    fontSize: 12,
    fontFamily: 'monospace',
    textAlign: 'center',
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  button: { marginTop: 16, paddingVertical: 12, paddingHorizontal: 32, borderRadius: 8 },
  buttonText: { color: WHITE, fontSize: 15, fontWeight: '600' },
});
