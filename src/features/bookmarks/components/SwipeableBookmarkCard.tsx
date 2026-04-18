import React, { useRef, useCallback } from 'react';
import { View, Text, TouchableOpacity, Animated, StyleSheet } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { useAppTheme } from '@shared/hooks/useAppTheme';
import { formatRelativeTime, parseDomain, formatScore } from '@shared/lib/formatters';
import { FaviconImage } from '@shared/components/FaviconImage';
import type { StoryItem } from '@features/articles/api/hackerNewsApi';

export const BOOKMARK_CARD_HEIGHT = 90;

interface Props {
  story: StoryItem;
  onPress: (story: StoryItem) => void;
  onRemove: (id: number) => void;
}

function SwipeableBookmarkCardComponent({ story, onPress, onRemove }: Props): React.ReactElement {
  const { colors } = useAppTheme();
  const swipeRef = useRef<Swipeable>(null);

  const handleRemove = useCallback(() => {
    swipeRef.current?.close();
    onRemove(story.id);
  }, [onRemove, story.id]);

  const renderRightActions = useCallback(
    (_: Animated.AnimatedInterpolation<number>, dragX: Animated.AnimatedInterpolation<number>) => {
      const scale = dragX.interpolate({
        inputRange: [-80, 0],
        outputRange: [1, 0],
        extrapolate: 'clamp',
      });
      return (
        <TouchableOpacity style={styles.deleteAction} onPress={handleRemove} activeOpacity={0.8}>
          <Animated.Text style={[styles.deleteText, { transform: [{ scale }] }]}>
            {'Delete'}
          </Animated.Text>
        </TouchableOpacity>
      );
    },
    [handleRemove],
  );

  return (
    <Swipeable
      ref={swipeRef}
      renderRightActions={renderRightActions}
      rightThreshold={40}
      onSwipeableOpen={handleRemove}
    >
      <TouchableOpacity onPress={() => onPress(story)} activeOpacity={0.7}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderBottomColor: colors.border,
              height: BOOKMARK_CARD_HEIGHT,
            },
          ]}
        >
          <View style={styles.row}>
            <FaviconImage domain={parseDomain(story.url)} size={28} />
            <View style={styles.content}>
              <Text style={[styles.title, { color: colors.text.primary }]} numberOfLines={2}>
                {story.title}
              </Text>
              <Text style={[styles.meta, { color: colors.text.secondary }]}>
                {formatScore(story.score)} pts · {formatRelativeTime(story.time)}
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Swipeable>
  );
}

export const SwipeableBookmarkCard = React.memo(SwipeableBookmarkCardComponent);

const DELETE_BG = '#EF4444';
const WHITE = '#FFF';

const styles = StyleSheet.create({
  card: {
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  content: { flex: 1, marginLeft: 10 },
  title: { fontSize: 13, fontWeight: '600', lineHeight: 18, marginBottom: 3 },
  meta: { fontSize: 12 },
  deleteAction: {
    backgroundColor: DELETE_BG,
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
  },
  deleteText: { color: WHITE, fontSize: 13, fontWeight: '600' },
});
