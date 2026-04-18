import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useAppTheme } from '../hooks/useAppTheme';
import { useNetworkStatus } from '../hooks/useNetworkStatus';

export function OfflineBanner(): React.ReactElement | null {
  const { colors } = useAppTheme();
  const { isOnline } = useNetworkStatus();
  if (isOnline) {
    return null;
  }
  return (
    <View style={[styles.banner, { backgroundColor: colors.offline }]}>
      <Text style={styles.text}>{'You are offline'}</Text>
    </View>
  );
}

const WHITE = '#FFFFFF';

const styles = StyleSheet.create({
  banner: { paddingVertical: 6, paddingHorizontal: 16, alignItems: 'center' },
  text: { color: WHITE, fontSize: 12, fontWeight: '500' },
});
