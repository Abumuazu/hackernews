import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useAppTheme } from '../hooks/useAppTheme';

export function SkeletonBox({
  width,
  height,
  borderRadius = 4,
}: {
  width: number | `${number}%`;
  height: number;
  borderRadius?: number;
}): React.ReactElement {
  const { colors } = useAppTheme();
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.3, duration: 800, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 800, useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[{ width, height, borderRadius, backgroundColor: colors.skeleton, opacity }]}
    />
  );
}

export function StoryCardSkeleton(): React.ReactElement {
  const { colors } = useAppTheme();
  return (
    <View
      style={[styles.card, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}
    >
      <View style={styles.row}>
        <SkeletonBox width={32} height={32} borderRadius={6} />
        <View style={styles.content}>
          <SkeletonBox width="80%" height={14} />
          <View style={styles.gap} />
          <SkeletonBox width="50%" height={11} />
          <View style={styles.gap} />
          <SkeletonBox width="35%" height={11} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 120,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  content: { flex: 1, marginLeft: 12 },
  gap: { height: 6 },
});
