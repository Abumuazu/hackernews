import React, { useState } from 'react';
import { Image, View, Text, StyleSheet } from 'react-native';
import { useAppTheme } from '../hooks/useAppTheme';

interface Props {
  domain: string;
  size?: number;
}

export function FaviconImage({ domain, size = 32 }: Props): React.ReactElement {
  const { colors } = useAppTheme();
  const [failed, setFailed] = useState(false);
  const initial = domain.charAt(0).toUpperCase();
  const uri = `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;

  if (failed) {
    return (
      <View
        style={[
          styles.fallback,
          {
            width: size,
            height: size,
            backgroundColor: colors.surfaceElevated,
            borderColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.initial, { color: colors.text.secondary, fontSize: size * 0.45 }]}>
          {initial}
        </Text>
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={[styles.image, { width: size, height: size }]}
      onError={() => setFailed(true)}
    />
  );
}

const styles = StyleSheet.create({
  image: { borderRadius: 6 },
  fallback: { borderRadius: 6, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  initial: { fontWeight: '700' },
});
