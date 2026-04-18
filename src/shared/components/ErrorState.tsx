import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useAppTheme } from '../hooks/useAppTheme';

interface Props {
  message: string;
  onRetry: () => void;
}

export function ErrorState({ message, onRetry }: Props): React.ReactElement {
  const { colors } = useAppTheme();
  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>{'⚠️'}</Text>
      <Text style={[styles.title, { color: colors.text.primary }]}>{'Something went wrong'}</Text>
      <Text style={[styles.message, { color: colors.text.secondary }]}>{message}</Text>
      <TouchableOpacity
        style={[styles.button, { backgroundColor: colors.accent }]}
        onPress={onRetry}
        activeOpacity={0.8}
      >
        <Text style={styles.buttonText}>{'Try again'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const WHITE = '#FFFFFF';

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emoji: { fontSize: 48, marginBottom: 16 },
  title: { fontSize: 18, fontWeight: '600', textAlign: 'center', marginBottom: 8 },
  message: { fontSize: 14, textAlign: 'center', lineHeight: 20, marginBottom: 24 },
  button: { paddingVertical: 12, paddingHorizontal: 32, borderRadius: 8 },
  buttonText: { color: WHITE, fontSize: 15, fontWeight: '600' },
});
